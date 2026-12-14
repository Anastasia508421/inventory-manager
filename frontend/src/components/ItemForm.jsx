
import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiTrash2 } from 'react-icons/fi';
import {
  getItems,
  createItem,
  updateItem,
} from '../services/itemsApi';
import {
  validateItemForm,
  formToPayload,
} from '../utils/itemForm';

// valorile initiale ale formularului
const initialForm = {
  name: '',
  serialNumber: '',
  value: '',
  category: '',
  purchaseDate: '',
  photo: null,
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
  const isEditing = id !== undefined;

  // starea formularului
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // starea fotografiei
  const [photoError, setPhotoError] = useState('');
  const [readingPhoto, setReadingPhoto] = useState(false);

  // preluam datele obiectului pentru editare
  useEffect(() => {
    if (!isEditing) return;

    let active = true;

    const loadItem = async () => {
      try {
        const items = await getItems();

        const item = items.find(
          (item) => String(item.id) === id
        );

        if (!active) return;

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
          photo: item.photo || null,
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

  // actualizam campurile formularului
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

  // selectam si validam fotografia
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    e.target.value = '';
    setPhotoError('');
    setError('');

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setPhotoError('Selectează o imagine JPEG, PNG sau WebP.');
      return;
    }

    if (file.size === 0 || file.size > 2 * 1024 * 1024) {
      setPhotoError('Fotografia trebuie să aibă maximum 2 MB și să nu fie goală.');
      return;
    }

    // citim fotografia in format base64
    const reader = new FileReader();

    setReadingPhoto(true);

    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photo: reader.result,
      }));
    };

    reader.onerror = () => {
      setPhotoError('Fotografia nu a putut fi citită.');
    };

    reader.onloadend = () => {
      setReadingPhoto(false);
    };

    reader.readAsDataURL(file);
  };

  // eliminam fotografia selectata
  const handleRemovePhoto = () => {
    setForm((prev) => ({
      ...prev,
      photo: null,
    }));

    setPhotoError('');
    setError('');
  };

  // validam si salvam obiectul
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (readingPhoto || saving) return;

    setError('');

    const validationErrors = validateItemForm(form);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...formToPayload(form),
        photo: form.photo,
      };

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
            'Numărul de serie există deja.',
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
          ? 'Modifică informațiile obiectului.'
          : 'Completează informațiile despre noul obiect.'}
      </p>

      {/* mesajul de incarcare */}
      {loading && (
        <p className="mt-6 text-slate-500">
          Se încarcă obiectul...
        </p>
      )}

      {/* eroarea de incarcare */}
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

      {!loading && !loadError && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {/* mesajul de eroare */}
          {error && (
            <p
              role="alert"
              className="mb-5 rounded-lg bg-red-100 p-4 text-red-700"
            >
              {error}
            </p>
          )}

          {/* campurile formularului */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={handleChange}
                  inputMode={
                    field.name === 'value'
                      ? 'decimal'
                      : undefined
                  }
                  required
                  disabled={saving}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={
                    errors[field.name]
                      ? `${field.name}-error`
                      : undefined
                  }
                  className={`w-full rounded-lg border p-3 ${
                    errors[field.name]
                      ? 'border-red-500'
                      : 'border-slate-300'
                  }`}
                />

                {errors[field.name] && (
                  <p
                    id={`${field.name}-error`}
                    className="mt-1 text-sm text-red-600"
                  >
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* selectarea fotografiei */}
          <div className="mt-6 border-t border-slate-200 pt-5">
            <label
              htmlFor="photo"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Fotografie (opțional)
            </label>

            <input
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              disabled={saving || readingPhoto}
              className="w-full rounded-lg border border-slate-300 p-3"
            />

            <p className="mt-2 text-xs text-slate-500">
              Formate acceptate: JPEG, PNG, WebP. Maximum 2 MB.
            </p>

            {readingPhoto && (
              <p className="mt-3 text-sm text-slate-500">
                Se încarcă fotografia...
              </p>
            )}

            {photoError && (
              <p
                role="alert"
                className="mt-2 text-sm text-red-600"
              >
                {photoError}
              </p>
            )}

            {/* previzualizarea fotografiei */}
            {form.photo && (
              <div className="mt-4">
                <img
                  src={form.photo}
                  alt="Previzualizarea fotografiei obiectului"
                  className="h-40 w-40 rounded-lg border border-slate-200 object-contain"
                />

                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={saving || readingPhoto}
                  className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  <FiTrash2 />
                  Elimină fotografia
                </button>
              </div>
            )}
          </div>

          {/* butoanele formularului */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
            <p className="text-sm text-slate-500">
              Toate câmpurile, cu excepția fotografiei, sunt obligatorii.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/inventory"
                className="rounded-lg border border-slate-300 px-5 py-3 text-slate-600 hover:bg-slate-100"
              >
                Anulează
              </Link>

              <button
                type="submit"
                disabled={saving || readingPhoto}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <FiSave />

                {saving
                  ? 'Se salvează...'
                  : 'Salvează obiectul'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

const ItemForm = () => {
  const { id } = useParams();

  return (
    <ItemFormContent
      key={id ?? 'new'}
      id={id}
    />
  );
};

export default ItemForm;
