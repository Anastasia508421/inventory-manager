
import { NavLink, Outlet } from 'react-router-dom';
import {
  FiGrid,
  FiPackage,
  FiPlusCircle,
  FiFileText,
  FiUpload,
} from 'react-icons/fi';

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
  return (
    <div className="min-h-screen bg-slate-100 md:flex print:block print:min-h-0 print:bg-white">
      {/* meniul lateral */}
      <aside className="bg-slate-800 p-5 text-white md:w-64 md:shrink-0 print:hidden">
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
      </aside>

      {/* continutul paginii selectate */}
      <main className="min-w-0 flex-1 p-6 print:p-0">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
