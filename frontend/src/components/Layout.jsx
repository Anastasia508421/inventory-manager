
import { NavLink, Outlet } from 'react-router-dom';
import {
  FiGrid,
  FiPackage,
  FiPlusCircle,
  FiFileText,
  FiUpload,
  FiUser,
  FiLogOut,
} from 'react-icons/fi';
import { useAuth } from '../context/useAuth';

// optiunile din meniul lateral
const menuItems = [
  {
    path: '/',
    name: 'Panou principal',
    icon: FiGrid,
  },
  {
    path: '/inventory',
    name: 'Inventar',
    icon: FiPackage,
  },
  {
    path: '/inventory/new',
    name: 'Adaugă obiect',
    icon: FiPlusCircle,
  },
  {
    path: '/inventory/import',
    name: 'Import inventar',
    icon: FiUpload,
  },
  {
    path: '/reports',
    name: 'Rapoarte',
    icon: FiFileText,
  },
];

// structura principala a paginilor
const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 md:flex print:block print:min-h-0 print:bg-white">

      {/* meniul lateral */}
      <aside className="flex flex-col bg-slate-800 p-5 text-white md:w-64 md:shrink-0 print:hidden">

        <div className="mb-8 flex items-center gap-3">
          <FiPackage className="text-3xl text-blue-400" />

          <span className="text-xl font-bold">
            Inventory Manager
          </span>
        </div>

        <nav className="space-y-2">
          {menuItems.map(({ path, name, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                }`
              }
            >
              <Icon className="text-xl" />
              {name}
            </NavLink>
          ))}
        </nav>

        {/* utilizatorul autentificat */}
        <div className="mt-auto pt-8">
          <div className="border-t border-slate-700 pt-4">

            <div className="mb-3 flex items-center gap-3 px-4">
              <FiUser className="shrink-0 text-xl text-blue-400" />

              <div className="min-w-0">
                <p className="break-all font-medium">
                  {user?.name}
                </p>

                <p className="break-all text-xs text-slate-400">
                  {user?.email}
                </p>
              </div>
            </div>

            {/* butonul de deconectare */}
            <button
              type="button"
              onClick={() => logout()}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-slate-700"
            >
              <FiLogOut className="text-xl" />
              Deconectare
            </button>
          </div>
        </div>
      </aside>

      {/* continutul paginii selectate */}
      <main className="min-w-0 flex-1 p-6 print:p-0">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
