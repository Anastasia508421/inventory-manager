
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthProvider from './context/AuthProvider';
import ProtectedRoute from './components/ProtectedRoute';
import AuthForm from './components/AuthForm';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import ItemForm from './components/ItemForm';
import Reports from './components/Reports';
import ImportItems from './components/ImportItems';

// pagina pentru rutele inexistente
const Page = ({ title }) => {
  return (
    <h1 className="text-3xl font-bold text-slate-800">
      {title}
    </h1>
  );
};

// rutele aplicatiei
const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* rutele publice */}
          <Route
            path="/login"
            element={<AuthForm key="login" />}
          />

          <Route
            path="/register"
            element={<AuthForm key="register" isRegister />}
          />

          {/* rutele protejate */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>

              <Route index element={<Dashboard />} />

              <Route
                path="inventory"
                element={<Inventory />}
              />

              <Route
                path="inventory/new"
                element={<ItemForm />}
              />

              <Route
                path="inventory/:id/edit"
                element={<ItemForm />}
              />

              <Route
                path="inventory/import"
                element={<ImportItems />}
              />

              <Route
                path="reports"
                element={<Reports />}
              />

              <Route
                path="*"
                element={<Page title="Pagina nu a fost găsită" />}
              />

            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
