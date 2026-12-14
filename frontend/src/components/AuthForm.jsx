
import { useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { FiPackage } from 'react-icons/fi';
import { useAuth } from '../context/useAuth';
import { registerRequest } from '../services/authApi';

const AuthForm = ({ isRegister = false }) => {
  const { isAuthenticated, login, notice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // starea formularului
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // redirectionam utilizatorul autentificat
  if (isAuthenticated) {
    return (
      <Navigate
        to={location.state?.from || '/'}
        replace
      />
    );
  }

  // actualizam campurile formularului
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  };

  // trimitem datele catre server
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister && !form.name.trim()) {
      setError('Introdu numele tău.');
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        // cream contul utilizatorului
        await registerRequest(
          form.name.trim(),
          form.email.trim(),
          form.password
        );

        navigate('/login', {
          replace: true,
          state: {
            message: 'Contul a fost creat. Te poți autentifica.',
          },
        });
      } else {
        // autentificam utilizatorul
        await login(
          form.email.trim(),
          form.password
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Operația nu a putut fi efectuată.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

        {/* antetul formularului */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 w-fit rounded-xl bg-blue-100 p-4">
            <FiPackage className="text-4xl text-blue-600" />
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Inventory Manager
          </h1>

          <p className="mt-2 text-slate-500">
            {isRegister
              ? 'Creează un cont nou'
              : 'Autentifică-te pentru a continua'}
          </p>
        </div>

        {/* mesajul dupa inregistrare */}
        {!isRegister && location.state?.message && (
          <p
            role="status"
            className="mb-4 rounded-lg bg-green-100 p-3 text-sm text-green-700"
          >
            {location.state.message}
          </p>
        )}

        {/* mesajul dupa expirarea sesiunii */}
        {!isRegister && notice && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-amber-100 p-3 text-sm text-amber-700"
          >
            {notice}
          </p>
        )}

        {/* mesajul de eroare */}
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* numele este necesar doar la inregistrare */}
          {isRegister && (
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Nume
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Introdu numele tău"
                autoComplete="name"
                required
                disabled={submitting}
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>
          )}

          {/* adresa de email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Introdu adresa de email"
              autoComplete="email"
              required
              disabled={submitting}
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>

          {/* parola utilizatorului */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Parolă
            </label>

            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder={
                isRegister
                  ? 'Minimum 6 caractere'
                  : 'Introdu parola'
              }
              autoComplete={
                isRegister
                  ? 'new-password'
                  : 'current-password'
              }
              minLength={isRegister ? 6 : undefined}
              required
              disabled={submitting}
              className="w-full rounded-lg border border-slate-300 p-3"
            />
          </div>

          {/* butonul formularului */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-lg bg-blue-600 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting
              ? 'Se procesează...'
              : isRegister
                ? 'Creează cont'
                : 'Autentificare'}
          </button>
        </form>

        {/* navigarea intre formulare */}
        <p className="mt-6 text-center text-sm text-slate-500">
          {isRegister ? 'Ai deja un cont? ' : 'Nu ai un cont? '}

          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-medium text-blue-600 hover:underline"
          >
            {isRegister
              ? 'Autentifică-te'
              : 'Înregistrează-te'}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthForm;
