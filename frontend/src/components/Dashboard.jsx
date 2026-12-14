
import { useState, useEffect } from 'react';
import { FiPackage, FiCreditCard, FiLayers, FiStar } from 'react-icons/fi';
import 'chart.js/auto';
import { Bar } from 'react-chartjs-2';
import { getItems } from '../services/itemsApi';
import { formatValue } from '../utils/items';

const Dashboard = () => {
  // starea inventarului
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // preluam datele de la server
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

  // calculam statisticile inventarului
  const totalItems = items.length;
  const totalValue = items.reduce((sum, item) => sum + item.value, 0);
  const categories = [...new Set(items.map((item) => item.category))];
  const totalCategories = categories.length;
  const valuableItems = items.filter((item) => item.value > 500).length;

  // formatam valoarea totala
  const formattedValue = formatValue(totalValue);

  // datele afisate in carduri
  const stats = [
    {
      title: 'Total obiecte',
      value: totalItems,
      icon: FiPackage,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Valoare totală',
      value: formattedValue,
      icon: FiCreditCard,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Categorii',
      value: totalCategories,
      icon: FiLayers,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Obiecte valoroase',
      value: valuableItems,
      icon: FiStar,
      color: 'bg-amber-100 text-amber-600',
    },
  ];

  // calculam numarul obiectelor din fiecare categorie
  const countData = {
    labels: categories,
    datasets: [
      {
        label: 'Număr de obiecte',
        data: categories.map(
          (category) =>
            items.filter((item) => item.category === category).length
        ),
        backgroundColor: '#2563eb',
      },
    ],
  };

  // calculam valoarea obiectelor din fiecare categorie
  const valueData = {
    labels: categories,
    datasets: [
      {
        label: 'Valoare (RON)',
        data: categories.map((category) =>
          items
            .filter((item) => item.category === category)
            .reduce((sum, item) => sum + item.value, 0)
        ),
        backgroundColor: '#16a34a',
      },
    ],
  };

  // configuram graficele
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800">
        Panou principal
      </h1>

      <p className="mt-2 text-slate-500">
        Bine ai venit! Aici poți urmări situația inventarului tău.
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
        <>
          {/* afisam cardurile cu statistici */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ title, value, icon: Icon, color }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className={`mb-4 w-fit rounded-lg p-3 ${color}`}>
                  <Icon className="text-2xl" />
                </div>

                <p className="text-sm text-slate-500">
                  {title}
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-800">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* afisam graficele daca exista obiecte */}
          {items.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-bold text-slate-800">
                  Numărul obiectelor pe categorii
                </h2>

                <div className="relative h-72">
                  <Bar
                    data={countData}
                    options={chartOptions}
                    aria-label="Numărul obiectelor pe categorii"
                    role="img"
                  />
                </div>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-bold text-slate-800">
                  Valoarea obiectelor pe categorii
                </h2>

                <div className="relative h-72">
                  <Bar
                    data={valueData}
                    options={chartOptions}
                    aria-label="Valoarea obiectelor pe categorii"
                    role="img"
                  />
                </div>
              </div>
            </div>
          )}

          {/* mesajul pentru inventarul gol */}
          {items.length === 0 && (
            <p className="mt-6 text-slate-500">
              Nu există obiecte în inventar.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
