
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Inventory from './Inventory';

// pregatim functiile simulate
const mocks = vi.hoisted(() => ({
  get: vi.fn(),
}));

// simulam clientul axios
vi.mock('axios', () => ({
  default: {
    create: () => ({
      get: mocks.get,
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    }),
  },
}));

// pregatim datele pentru testare
const testItems = [
  {
    id: 1,
    name: 'Laptop Lenovo',
    serialNumber: 'LEN-001',
    value: 3500,
    category: 'Electronice',
    purchaseDate: '2026-11-01',
    photo: null,
  },
  {
    id: 2,
    name: 'Scaun de birou',
    serialNumber: 'SCA-002',
    value: 350,
    category: 'Mobilier',
    purchaseDate: '2026-11-10',
    photo: null,
  },
];

// afisam componenta in router
const renderInventory = () =>
  render(
    <MemoryRouter>
      <Inventory />
    </MemoryRouter>
  );

// resetam simularea inaintea fiecarui test
beforeEach(() => {
  mocks.get.mockReset();

  mocks.get.mockResolvedValue({
    data: {
      success: true,
      data: testItems,
    },
  });
});

describe('Inventory', () => {
  // testul 1: afisarea obiectelor
  it('afiseaza obiectele din inventar', async () => {
    renderInventory();

    expect(
      await screen.findByText('Laptop Lenovo')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Scaun de birou')
    ).toBeInTheDocument();
  });

  // testul 2: inventarul gol
  it('afiseaza mesajul pentru inventarul gol', async () => {
    mocks.get.mockResolvedValue({
      data: {
        success: true,
        data: [],
      },
    });

    renderInventory();

    expect(
      await screen.findByText('Nu există obiecte în inventar.')
    ).toBeInTheDocument();
  });

  // testul 3: eroarea serverului
  it('afiseaza mesajul de eroare', async () => {
    mocks.get.mockRejectedValue(
      new Error('Eroare server')
    );

    renderInventory();

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Inventarul nu a putut fi încărcat.'
    );
  });

  // testul 4: cautarea dupa denumire
  it('cauta obiectele dupa denumire', async () => {
    const user = userEvent.setup();

    renderInventory();

    await screen.findByText('Laptop Lenovo');

    await user.type(
      screen.getByLabelText('Caută obiecte'),
      'Laptop'
    );

    expect(
      screen.getByText('Laptop Lenovo')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Scaun de birou')
    ).not.toBeInTheDocument();
  });

  // testul 5: cautarea dupa numarul de serie
  it('cauta obiectele dupa numarul de serie', async () => {
    const user = userEvent.setup();

    renderInventory();

    await screen.findByText('Laptop Lenovo');

    await user.type(
      screen.getByLabelText('Caută obiecte'),
      'SCA-002'
    );

    expect(
      screen.getByText('Scaun de birou')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Laptop Lenovo')
    ).not.toBeInTheDocument();
  });
});
