
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AuthForm from './AuthForm';
import ProtectedRoute from './ProtectedRoute';
import AuthProvider from '../context/AuthProvider';

// pregatim functia simulata
const mocks = vi.hoisted(() => ({
  post: vi.fn(),
}));

// simulam biblioteca axios
vi.mock('axios', () => ({
  default: {
    post: mocks.post,
    create: () => ({
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    }),
  },
}));

// afisam rutele pentru testare
const renderAuth = (path = '/login') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route
            path="/login"
            element={<AuthForm />}
          />

          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={<h1>Panou principal</h1>}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

// completam formularul de autentificare
const fillLogin = async (user) => {
  await user.type(
    screen.getByLabelText('Email'),
    'test@example.com'
  );

  await user.type(
    screen.getByLabelText('Parolă'),
    'InventarTest123!'
  );
};

// resetam datele inaintea fiecarui test
beforeEach(() => {
  localStorage.clear();
  mocks.post.mockReset();
});

describe('AuthForm', () => {
  // testul 11: protejarea rutelor
  it('redirectioneaza utilizatorul neautentificat', async () => {
    renderAuth('/');

    expect(
      await screen.findByText(
        'Autentifică-te pentru a continua'
      )
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Panou principal')
    ).not.toBeInTheDocument();
  });

  // testul 12: autentificarea corecta
  it('autentifica utilizatorul cu date valide', async () => {
    const user = userEvent.setup();

    // cream un token demonstrativ pentru testare
    const payload = btoa(
      JSON.stringify({
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );

    mocks.post.mockResolvedValue({
      data: {
        success: true,
        data: {
          token: `header.${payload}.signature`,
          user: {
            id: 1,
            name: 'Test',
            email: 'test@example.com',
          },
        },
      },
    });

    renderAuth();

    await fillLogin(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Autentificare',
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Panou principal',
      })
    ).toBeInTheDocument();

    expect(
      localStorage.getItem('inventory.session')
    ).not.toBeNull();
  });

  // testul 13: autentificarea esuata
  it('afiseaza eroarea pentru date incorecte', async () => {
    const user = userEvent.setup();

    mocks.post.mockRejectedValue({
      response: {
        status: 401,
        data: {
          message: 'Email sau parolă incorectă.',
        },
      },
    });

    renderAuth();

    await fillLogin(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Autentificare',
      })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Email sau parolă incorectă.'
    );

    expect(
      localStorage.getItem('inventory.session')
    ).toBeNull();
  });
});
