
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ItemForm from './ItemForm';

// pregatim functiile simulate
const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
}));

// simulam clientul axios
vi.mock('axios', () => ({
  default: {
    create: () => ({
      get: mocks.get,
      post: mocks.post,
      put: mocks.put,
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    }),
  },
}));

// pregatim un obiect pentru testare
const testItem = {
  id: 1,
  name: 'Laptop Lenovo',
  serialNumber: 'LEN-001',
  value: 3500,
  category: 'Electronice',
  purchaseDate: '2026-11-01',
  photo: null,
};

// afisam formularul in router
const renderForm = (path = '/inventory/new') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/inventory/new"
          element={<ItemForm />}
        />

        <Route
          path="/inventory/:id/edit"
          element={<ItemForm />}
        />

        <Route
          path="/inventory"
          element={<h1>Inventar</h1>}
        />
      </Routes>
    </MemoryRouter>
  );

// completam formularul
const fillForm = async (user) => {
  await user.type(
    screen.getByLabelText('Denumire obiect'),
    testItem.name
  );

  await user.type(
    screen.getByLabelText('Număr de serie'),
    testItem.serialNumber
  );

  await user.type(
    screen.getByLabelText('Valoare estimată (RON)'),
    String(testItem.value)
  );

  await user.type(
    screen.getByLabelText('Categorie'),
    testItem.category
  );

  fireEvent.change(
    screen.getByLabelText('Data achiziției'),
    {
      target: {
        value: testItem.purchaseDate,
      },
    }
  );
};

// resetam simularile inaintea fiecarui test
beforeEach(() => {
  mocks.get.mockReset();
  mocks.post.mockReset();
  mocks.put.mockReset();

  mocks.get.mockResolvedValue({
    data: {
      success: true,
      data: [testItem],
    },
  });

  mocks.post.mockResolvedValue({
    data: {
      success: true,
      data: testItem,
    },
  });

  mocks.put.mockResolvedValue({
    data: {
      success: true,
      data: testItem,
    },
  });
});

describe('ItemForm', () => {
  // testul 6: formularul gol
  it('valideaza campurile obligatorii', async () => {
    const user = userEvent.setup();

    renderForm();

    await user.click(
      screen.getByRole('button', {
        name: 'Salvează obiectul',
      })
    );

    expect(
      screen.getByText('Introdu denumirea obiectului.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Introdu numărul de serie.')
    ).toBeInTheDocument();

    expect(mocks.post).not.toHaveBeenCalled();
  });

  // testul 7: valoarea negativa
  it('respinge valoarea negativa', async () => {
    const user = userEvent.setup();

    renderForm();

    await fillForm(user);

    const valueInput = screen.getByLabelText(
      'Valoare estimată (RON)'
    );

    await user.clear(valueInput);
    await user.type(valueInput, '-100');

    await user.click(
      screen.getByRole('button', {
        name: 'Salvează obiectul',
      })
    );

    expect(valueInput).toHaveAttribute(
      'aria-invalid',
      'true'
    );

    expect(mocks.post).not.toHaveBeenCalled();
  });

  // testul 8: adaugarea unui obiect valid
  it('adauga un obiect valid', async () => {
    const user = userEvent.setup();

    renderForm();

    await fillForm(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Salvează obiectul',
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Inventar',
      })
    ).toBeInTheDocument();

    expect(mocks.post).toHaveBeenCalledWith('', {
      name: testItem.name,
      serialNumber: testItem.serialNumber,
      value: testItem.value,
      category: testItem.category,
      purchaseDate: testItem.purchaseDate,
      photo: null,
    });
  });

  // testul 9: numarul de serie duplicat
  it('afiseaza eroarea pentru seria duplicata', async () => {
    const user = userEvent.setup();

    mocks.post.mockRejectedValue({
      response: {
        status: 409,
        data: {
          message: 'Numărul de serie există deja.',
        },
      },
    });

    renderForm();

    await fillForm(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Salvează obiectul',
      })
    );

    expect(
      await screen.findByText(
        'Numărul de serie există deja.'
      )
    ).toBeInTheDocument();
  });

  // testul 10: editarea unui obiect
  it('incarca si actualizeaza un obiect', async () => {
    const user = userEvent.setup();

    renderForm('/inventory/1/edit');

    await screen.findByDisplayValue('Laptop Lenovo');

    const valueInput = screen.getByLabelText(
      'Valoare estimată (RON)'
    );

    expect(valueInput).toHaveValue('3500');

    await user.clear(valueInput);
    await user.type(valueInput, '3200');

    await user.click(
      screen.getByRole('button', {
        name: 'Salvează obiectul',
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Inventar',
      })
    ).toBeInTheDocument();

    expect(mocks.put).toHaveBeenCalledWith('/1', {
      name: testItem.name,
      serialNumber: testItem.serialNumber,
      value: 3200,
      category: testItem.category,
      purchaseDate: testItem.purchaseDate,
      photo: null,
    });
  });
});
