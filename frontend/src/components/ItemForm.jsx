
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';
import { getItems, createItem, updateItem } from '../services/itemsApi';
import { validateItemForm, formToPayload } from '../utils/itemForm';

// valorile initiale ale formularului
const initialForm = {
  name: '',
  serialNumber: '',
  value: '',
  category: '',
  purchaseDate: '',
};

// campurile formularului
const fields = [
  {
    name: 'name',
    label: 'Denumire obiect',
    type: 'text',
    placeholder: 'Ex: Laptop Lenovo',
  },
  {
    name: 'serialNumber',
    label: 'Număr de serie',
    type: 'text',
    placeholder: 'Ex: LEN-002',
  },
  {
    name: 'value',
    label: 'Valoare estimată (RON)',
    type: 'text',
    placeholder: 'Ex: 1500,00',
  },
  {
    name: 'category',
    label: 'Categorie',
    type: 'text',
    placeholder: 'Ex: Electronice',
  },
  {
    name: 'purchaseDate',
    label: 'Data achiziției',
    type: 'date',
  },
];

const ItemFormContent = ({ id }) => {
  const navigate = useNavigate();

  // verificam daca suntem in modul de editare
  const isEditing = id !== undefined;

  // starea formularului
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // incarcam obiectul pentru editare
  useEffect(() => {
    if (!isEditing) {
      return;
    }

    let active = true;

    const loadItem = async () => {
      try {
        const items = await getItems();
        const item = items.find((item) => String(item.id) === id);

        if (!active) {
          return;
        }

        if (!item) {
          setLoadError('Obiectul nu a fost găsit.');
          return;
        }

        setForm({
          name: item.name,
          serialNumber: item.serialNumber,
          value: String(item.value),
          category: item.category,
          purchaseDate: item.purchaseDate,
        });
      } catch {
        if (active) {
          setLoadError('Obiectul nu a putut fi încărcat.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadItem();

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  // actualizam campul modificat
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));

    setError('');
  };

  // validam si salvam obiectul
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    const validationErrors = validateItemForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const payload = formToPayload(form);

      // alegem operatia in functie de modul formularului
      if (isEditing) {
        await updateItem(id, payload);
      } else {
        await createItem(payload);
      }

      navigate('/inventory');
    } catch (err) {
      if (err.response?.status === 409) {
        setErrors({
          serialNumber:
            err.response?.data?.message ||
            'Există deja un obiect cu acest număr de serie.',
        });
      } else {
        setError(
          err.response?.data?.message ||
            'Obiectul nu a putut fi salvat.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800">
        {isEditing ? 'Editează obiect' : 'Adaugă obiect'}
      </h1>

      <p className="mt-2 text-slate-500">
        {isEditing
          ? 'Modifică informațiile despre obiectul selectat.'
          : 'Completează informațiile despre obiectul tău.'}
      </p>

      {/* mesajul de incarcare */}
      {loading && (
        <p className="mt-6 text-slate-500">
          Se încarcă obiectul...
        </p>
      )}

      {/* mesajul pentru erorile de incarcare */}
      {loadError && (
        <div className="mt-6">
          <p
            role="alert"
            className="rounded-lg bg-red-100 p-4 text-red-700"
          >
            {loadError}
          </p>

          <Link
            to="/inventory"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            Înapoi la inventar
          </Link>
        </div>
      )}

      {/* afisam formularul daca datele sunt disponibile */}
      {!loading && !loadError && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {/* mesajul de eroare de la server */}
          {error && (
            <p
              role="alert"
              className="mb-5 rounded-lg bg-red-100 p-4 text-red-700"
            >
              {error}
            </p>
          )}

          {/* afisam campurile formularului */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  {field.label} *
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  inputMode={
                    field.name === 'value' ? 'decimal' : undefined
                  }
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={
                    errors[field.name]
                      ? `${field.name}-error`
                      : undefined
                  }
                  className={`w-full rounded-lg border p-3 outline-none focus:ring-2 focus:ring-blue-200 ${
                    errors[field.name]
                      ? 'border-red-500'
                      : 'border-slate-300'
                  }`}
                />

                {errors[field.name] && (
                  <p
                    id={`${field.name}-error`}
                    role="alert"
                    className="mt-1 text-sm text-red-600"
                  >
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm text-slate-500">
            * Toate câmpurile sunt obligatorii.
          </p>

          {/* butoanele formularului */}
          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
            <Link
              to="/inventory"
              className="rounded-lg border border-slate-300 px-5 py-3 text-slate-600 hover:bg-slate-100"
            >
              Anulează
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <FiSave />

              {saving
                ? 'Se salvează...'
                : isEditing
                  ? 'Salvează modificările'
                  : 'Salvează obiectul'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

// resetam formularul cand schimbam obiectul sau modul
const ItemForm = () => {
  const { id } = useParams();

  return <ItemFormContent key={id ?? 'new'} id={id} />;
};

export default ItemForm;
