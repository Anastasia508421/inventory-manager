
// cautam si filtram obiectele
export const filterItems = (items, search, minValue, maxValue) => {
  const term = search.trim().toLowerCase();

  return items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(term) ||
      item.serialNumber.toLowerCase().includes(term);

    const matchesMin =
      minValue === '' || item.value >= Number(minValue);

    const matchesMax =
      maxValue === '' || item.value <= Number(maxValue);

    return matchesSearch && matchesMin && matchesMax;
  });
};

// sortam obiectele dupa coloana selectata
export const sortItems = (items, sortBy, sortDirection) => {
  return items.toSorted((a, b) => {
    let result;

    if (sortBy === 'value') {
      result = a.value - b.value;
    } else {
      result = a[sortBy].localeCompare(b[sortBy], 'ro');
    }

    return sortDirection === 'asc' ? result : -result;
  });
};

// formatam valorile monetare in lei
export const formatValue = (value) => {
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};
