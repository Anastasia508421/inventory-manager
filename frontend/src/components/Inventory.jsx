
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiImage,
} from 'react-icons/fi';
import { getItems, deleteItem } from '../services/itemsApi';
import {
  filterItems,
  sortItems,
  formatValue,
} from '../utils/items';
import ConfirmDialog from './ConfirmDialog';

const Inventory = () => {
  // starea inventarului
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // starea filtrelor si a sortarii
  const [search, setSearch] = useState('');
  const [minValue, setMinValue] = useState('');
  const [maxValue, setMaxValue] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  // starea operatiei de stergere
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // preluam obiectele de la server
  useEffect(() => {
    const loadItems = async () => {
      try {
        const data = await getItems();
        setItems(data);
      } catch {
        setError('Inventarul nu a putut fi încărcat.');
      } finally {
        setLoading(false);
      }
    };

    loadItems();
  }, []);

  // schimbam coloana sau directia de sortare
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortDirection(
        sortDirection === 'asc' ? 'desc' : 'asc'
      );
    } else {
      setSortBy(column);
      setSortDirection('asc');
    }
  };

  // afisam sageata pentru coloana sortata
  const sortArrow = (column) => {
    if (sortBy !== column) return '↕';

    return sortDirection === 'asc' ? '↑' : '↓';
  };

  // selectam obiectul pentru stergere
  const handleDeleteRequest = (item) => {
    setDeleteError('');
    setSelectedItem(item);
  };

  // anulam stergerea
  const handleCancelDelete = () => {
    if (!deleting) {
      setSelectedItem(null);
      setDeleteError('');
    }
  };

  // stergem obiectul dupa confirmare
  const handleConfirmDelete = async () => {
    if (!selectedItem || deleting) return;

    setDeleting(true);
    setDeleteError('');

    try {
      await deleteItem(selectedItem.id);

      // actualizam lista dupa stergerea din backend
      setItems((prev) =>
        prev.filter((item) => item.id !== selectedItem.id)
      );

      setSelectedItem(null);
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          'Obiectul nu a putut fi șters.'
      );
    } finally {
      setDeleting(false);
    }
  };

  // verificam intervalul de valori
  const invalidRange =
    minValue !== '' &&
    maxValue !== '' &&
    Number(minValue) > Number(maxValue);

  // filtram si sortam obiectele
  const filteredItems = filterItems(
    items,
    search,
    minValue,
    maxValue
  );

  const visibleItems = sortItems(
    filteredItems,
    sortBy,
    sortDirection
  );

  // calculam valoarea totala a inventarului
  const totalValue = items.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800">
        Inventar
      </h1>

      <p className="mt-2 text-slate-500">
        Gestionează obiectele tale personale.
      </p>

      {/* mesajul de incarcare */}
      {loading && (
        <p className="mt-6 text-slate-500">
          Se încarcă inventarul...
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
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

          {/* campurile de cautare si filtrare */}
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div>
              <label
                htmlFor="search"
                className="mb-2 block text-sm font-medium"
              >
                Caută obiecte
              </label>

              <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3">
                <FiSearch className="text-slate-400" />

                <input
                  id="search"
                  type="search"
                  placeholder="Denumire sau număr de serie"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full py-3 outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="minValue"
                className="mb-2 block text-sm font-medium"
              >
                Valoare minimă
              </label>

              <input
                id="minValue"
                type="number"
                min="0"
                step="any"
                placeholder="De la"
                value={minValue}
                onChange={(e) => setMinValue(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div>
              <label
                htmlFor="maxValue"
                className="mb-2 block text-sm font-medium"
              >
                Valoare maximă
              </label>

              <input
                id="maxValue"
                type="number"
                min="0"
                step="any"
                placeholder="Până la"
                value={maxValue}
                onChange={(e) => setMaxValue(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>
          </div>

          {/* mesajul pentru intervalul gresit */}
          {invalidRange && (
            <p
              role="alert"
              className="mb-4 text-sm text-red-600"
            >
              Valoarea minimă nu poate fi mai mare decât
              valoarea maximă.
            </p>
          )}

          {/* mesajul pentru inventarul gol */}
          {items.length === 0 && (
            <p className="py-6 text-center text-slate-500">
              Nu există obiecte în inventar.
            </p>
          )}

          {/* mesajul pentru cautarea fara rezultate */}
          {!invalidRange &&
            items.length > 0 &&
            visibleItems.length === 0 && (
              <p className="py-6 text-center text-slate-500">
                Nu au fost găsite obiecte care să corespundă
                filtrelor.
              </p>
            )}

          {/* tabelul cu obiecte */}
          {!invalidRange && visibleItems.length > 0 && (
            <>
              <p className="mb-3 text-sm text-slate-500">
                Obiectele cu valoarea peste 500 RON sunt
                evidențiate cu galben.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th scope="col" className="p-4">
                        Fotografie
                      </th>

                      <th scope="col" className="p-4">
                        <button
                          type="button"
                          onClick={() => handleSort('name')}
                          className="cursor-pointer hover:text-blue-600"
                        >
                          Denumire {sortArrow('name')}
                        </button>
                      </th>

                      <th scope="col" className="p-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleSort('serialNumber')
                          }
                          className="cursor-pointer hover:text-blue-600"
                        >
                          Număr de serie
                          {' '}
                          {sortArrow('serialNumber')}
                        </button>
                      </th>

                      <th scope="col" className="p-4">
                        Categorie
                      </th>

                      <th scope="col" className="p-4">
                        <button
                          type="button"
                          onClick={() => handleSort('value')}
                          className="cursor-pointer hover:text-blue-600"
                        >
                          Valoare estimată {sortArrow('value')}
                        </button>
                      </th>

                      <th scope="col" className="p-4">
                        Data achiziției
                      </th>

                      <th scope="col" className="p-4">
                        Acțiuni
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleItems.map((item) => (
                      // evidentiem obiectele cu valoarea peste 500 ron
                      <tr
                        key={item.id}
                        className={`border-b border-slate-200 ${
                          item.value > 500
                            ? 'bg-amber-100'
                            : 'hover:bg-slate-50'
                        }`}
                      >

                        {/* afisam fotografia obiectului */}
                        <td className="p-4">
                          {item.photo ? (
                            <img
                              src={item.photo}
                              alt={`Fotografie ${item.name}`}
                              className="h-16 w-16 rounded-lg border border-slate-200 bg-white object-contain"
                            />
                          ) : (
                            <div
                              role="img"
                              aria-label="Fără fotografie"
                              className="flex h-16 w-16 items-center justify-center rounded-lg border border-slate-200 bg-slate-100"
                            >
                              <FiImage className="text-2xl text-slate-400" />
                            </div>
                          )}
                        </td>

                        <td className="p-4 font-medium text-slate-800">
                          {item.name}
                        </td>

                        <td className="p-4 text-slate-600">
                          {item.serialNumber}
                        </td>

                        <td className="p-4">
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
                            {item.category}
                          </span>
                        </td>

                        <td className="p-4 font-medium">
                          {formatValue(item.value)}
                        </td>

                        <td className="p-4 text-slate-600">
                          {item.purchaseDate}
                        </td>

                        {/* actiunile disponibile pentru fiecare obiect */}
                        <td className="p-4">
                          <div className="flex flex-wrap gap-2">
                            <Link
                              to={`/inventory/${item.id}/edit`}
                              aria-label={`Editează ${item.name}`}
                              className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-blue-600 hover:bg-blue-100"
                            >
                              <FiEdit2 />
                              Editează
                            </Link>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteRequest(item)
                              }
                              aria-label={`Șterge ${item.name}`}
                              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-600 hover:bg-red-100"
                            >
                              <FiTrash2 />
                              Șterge
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* afisam numarul de obiecte si totalul */}
          <div className="mt-5 flex flex-wrap justify-between gap-3">
            <p className="text-sm text-slate-500">
              Obiecte afișate: {invalidRange ? 0 : visibleItems.length}
              {' '}din {items.length}
            </p>

            <p className="font-bold text-slate-800">
              Valoare totală: {formatValue(totalValue)}
            </p>
          </div>
        </div>
      )}

      {/* fereastra de confirmare a stergerii */}
      {selectedItem && (
        <ConfirmDialog
          itemName={selectedItem.name}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          deleting={deleting}
          error={deleteError}
        />
      )}
    </div>
  );
};

export default Inventory;
