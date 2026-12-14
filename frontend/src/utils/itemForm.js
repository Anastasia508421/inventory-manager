
// transformam valoarea introdusa intr-un numar
const parseValue = (value) => {
  const text = value.trim().replace(',', '.');

  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return NaN;
  }

  return Number(text);
};

// verificam daca data calendaristica este valida
const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

// verificam datele din formular
export const validateItemForm = (form) => {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = 'Introdu denumirea obiectului.';
  }

  if (!form.serialNumber.trim()) {
    errors.serialNumber = 'Introdu numărul de serie.';
  }

  if (!Number.isFinite(parseValue(form.value))) {
    errors.value = 'Introdu o valoare pozitivă sau zero, cu maximum două zecimale.';
  }

  if (!form.category.trim()) {
    errors.category = 'Introdu categoria obiectului.';
  }

  if (!isValidDate(form.purchaseDate)) {
    errors.purchaseDate = 'Selectează o dată de achiziție validă.';
  }

  return errors;
};

// pregatim datele pentru server
export const formToPayload = (form) => {
  return {
    name: form.name.trim(),
    serialNumber: form.serialNumber.trim(),
    value: parseValue(form.value),
    category: form.category.trim(),
    purchaseDate: form.purchaseDate,
  };
};
