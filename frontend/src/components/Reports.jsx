
import { useState, useEffect } from 'react';
import { FiPrinter, FiDownload, FiFileText } from 'react-icons/fi';
import { getItems, exportCSV } from '../services/itemsApi';
import { formatValue } from '../utils/items';
import { exportPDF } from '../utils/pdf';

const Reports = () => {
  // starea inventarului
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [csvError, setCsvError] = useState('');
  const [exportingCSV, setExportingCSV] = useState(false);

  // preluam obiectele de la server
  useEffect(() => {
    const loadItems = async () => {
      try {
        const data = await getItems();
        setItems(data);
      } catch {
        setError('Raportul nu a putut fi încărcat.');
      } finally {
        setLoading(false);
      }
    };

    loadItems();
  }, []);

  // descarcam fisierul csv
  const handleExportCSV = async () => {
    setCsvError('');
    setExportingCSV(true);

    try {
      const file = await exportCSV();

      // cream un link temporar pentru descarcare
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');

      link.href = url;
      link.download = 'inventar.csv';

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setCsvError('Fișierul CSV nu a putut fi descărcat.');
    } finally {
      setExportingCSV(false);
    }
  };

  // generam raportul pdf
  const handleExportPDF = () => {
    setPdfError('');

    try {
      exportPDF(items);
    } catch {
      setPdfError('Raportul PDF nu a putut fi generat.');
    }
  };

  return (
    <div>
      {/* antetul paginii */}
      <div className="print:hidden">
        <h1 className="text-3xl font-bold text-slate-800">
          Rapoarte
        </h1>

        <p className="mt-2 text-slate-500">
          Tipărește sau exportă raportul inventarului.
        </p>
      </div>

      {/* mesajul de incarcare */}
      {loading && (
        <p className="mt-6 text-slate-500">
          Se încarcă raportul...
        </p>
      )}

      {/* mesajul de eroare */}
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg bg-red-100 p-4 text-red-700"
        >
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          {/* butoanele pentru tiparire si export */}
          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
            >
              <FiPrinter />
              Tipărește raportul
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={exportingCSV}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              <FiDownload />

              {exportingCSV
                ? 'Se descarcă...'
                : 'Export CSV'}
            </button>

            <button
              type="button"
              onClick={handleExportPDF}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700"
            >
              <FiFileText />
              Export PDF
            </button>
          </div>

          {/* mesajul de eroare pentru exportul csv */}
          {csvError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-100 p-4 text-red-700 print:hidden"
            >
              {csvError}
            </p>
          )}

          {/* mesajul de eroare pentru exportul pdf */}
          {pdfError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-100 p-4 text-red-700 print:hidden"
            >
              {pdfError}
            </p>
          )}

          {/* raportul html */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm print:mt-0 print:border-0 print:p-0 print:shadow-none">
            <h2 className="mb-5 text-xl font-bold text-slate-800">
              Raport inventar
            </h2>

            {/* mesajul pentru inventarul gol */}
            {items.length === 0 && (
              <p className="text-slate-500">
                Nu există obiecte în inventar.
              </p>
            )}

            {/* tabelul raportului */}
            {items.length > 0 && (
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th scope="col" className="p-4">
                        Denumire
                      </th>

                      <th scope="col" className="p-4">
                        Număr de serie
                      </th>

                      <th scope="col" className="p-4 text-right">
                        Valoare
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-slate-200"
                      >
                        <td className="p-4 font-medium">
                          {item.name}
                        </td>

                        <td className="p-4">
                          {item.serialNumber}
                        </td>

                        <td className="p-4 text-right">
                          {formatValue(item.value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
