
import { useState } from 'react';
import { FiUpload } from 'react-icons/fi';
import { createItem } from '../services/itemsApi';
import { loadSession } from '../services/authApi';
import {
  validateItemForm,
  formToPayload,
} from '../utils/itemForm';

const ImportItems = () => {
  // starea importului
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  // selectam fisierul json
  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
    setError('');
    setResult(null);
  };

  // citim si importam obiectele
  const handleImport = async () => {
    setError('');
    setResult(null);

    if (!file) {
      setError('Selectează un fișier JSON.');
      return;
    }

    const session = loadSession();

    if (!session) {
      setError('Autentifică-te pentru a importa obiectele.');
      return;
    }

    setImporting(true);

    try {
      // citim continutul fisierului
      const text = await file.text();
      const items = JSON.parse(text);

      if (!Array.isArray(items)) {
        setError('Fișierul trebuie să conțină o listă de obiecte.');
        return;
      }

      let imported = 0;
      const failed = [];

      // parcurgem obiectele din fisier
      for (const [index, item] of items.entries()) {

        // verificam daca sesiunea este neschimbata
        if (loadSession()?.token !== session.token) {
          setError('Sesiunea s-a modificat sau a expirat. Importul a fost oprit.');
          break;
        }

        // verificam tipurile datelor
        if (
          !item ||
          typeof item.name !== 'string' ||
          typeof item.serialNumber !== 'string' ||
          typeof item.value !== 'number' ||
          typeof item.category !== 'string' ||
          typeof item.purchaseDate !== 'string'
        ) {
          failed.push(`Obiectul ${index + 1}: date invalide.`);
          continue;
        }

        // pregatim datele pentru validarea formularului
        const form = {
          name: item.name,
          serialNumber: item.serialNumber,
          value: String(item.value),
          category: item.category,
          purchaseDate: item.purchaseDate,
        };

        const errors = validateItemForm(form);

        if (Object.keys(errors).length > 0) {
          failed.push(
            `Obiectul ${index + 1}: ${Object.values(errors).join(' ')}`
          );
          continue;
        }

        // pregatim obiectul impreuna cu fotografia
        const payload = {
          ...formToPayload(form),
          photo: item.photo ?? null,
        };

        // salvam obiectul prin api
        try {
          await createItem(payload);
          imported++;
        } catch (err) {
          failed.push(
            `${item.name}: ${
              err.response?.data?.message ||
              'Obiectul nu a putut fi importat.'
            }`
          );

          if (err.response?.status === 401) {
            setError('Sesiunea nu mai este validă. Importul a fost oprit.');
            break;
          }
        }
      }

      // salvam rezultatul importului
      setResult({
        imported,
        failed,
        remaining: items.length - imported - failed.length,
      });
    } catch {
      setError('Fișierul JSON nu este valid sau nu poate fi citit.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800">
        Import inventar
      </h1>

      <p className="mt-2 text-slate-500">
        Importă obiecte dintr-un fișier JSON.
      </p>

      <div className="mt-6 max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        {/* selectarea fisierului */}
        <label
          htmlFor="importFile"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Selectează fișierul JSON
        </label>

        <input
          id="importFile"
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          disabled={importing}
          className="w-full rounded-lg border border-slate-300 p-3"
        />

        <button
          type="button"
          onClick={handleImport}
          disabled={importing}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <FiUpload />
          {importing ? 'Se importă...' : 'Importă obiectele'}
        </button>

        {/* mesajul de eroare */}
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-100 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        {/* rezultatul importului */}
        {result && (
          <div className="mt-5 space-y-3">
            <p className="rounded-lg bg-green-100 p-4 text-green-700">
              Obiecte importate: {result.imported}
            </p>

            {result.failed.length > 0 && (
              <div className="rounded-lg bg-red-100 p-4 text-red-700">
                <p className="font-medium">
                  Obiecte respinse: {result.failed.length}
                </p>

                <ul className="mt-2 list-disc pl-5 text-sm">
                  {result.failed.map((message, index) => (
                    <li key={index}>{message}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.remaining > 0 && (
              <p className="rounded-lg bg-amber-100 p-4 text-amber-700">
                Obiecte neprocesate: {result.remaining}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportItems;
