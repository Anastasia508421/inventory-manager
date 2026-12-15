const fs = require('fs').promises;
const path = require('path');
const { enqueueWrite } = require('../utils/fileQueue');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../data');
const DATA_FILE = path.join(DATA_DIR, 'items.json');

async function readItems() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeItems(items) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
}

async function getAllItems(userId) {
  const items = await readItems();
  return items.filter((item) => item.userId === userId);
}

async function createItem(newItemData, userId) {
  return enqueueWrite(DATA_FILE, async () => {
    const items = await readItems();

    const exists = items.some(
      (item) =>
        item.userId === userId &&
        item.serialNumber.toLowerCase() === newItemData.serialNumber.trim().toLowerCase()
    );
    if (exists) {
      const error = new Error('Există deja un obiect cu acest număr de serie în inventarul tău.');
      error.statusCode = 409;
      throw error;
    }

    const nextId = items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;

    const newItem = {
      id: nextId,
      userId,
      name: newItemData.name.trim(),
      serialNumber: newItemData.serialNumber.trim(),
      value: newItemData.value,
      category: newItemData.category.trim(),
      purchaseDate: newItemData.purchaseDate,
      photo: newItemData.photo || null
    };

    items.push(newItem);
    await writeItems(items);
    return newItem;
  });
}

async function updateItem(id, updatedData, userId) {
  return enqueueWrite(DATA_FILE, async () => {
    const items = await readItems();
    const index = items.findIndex((item) => item.id === Number(id) && item.userId === userId);

    if (index === -1) {
      const error = new Error('Obiectul nu a fost găsit.');
      error.statusCode = 404;
      throw error;
    }

    const duplicateSerial = items.some(
      (item) =>
        item.userId === userId &&
        item.id !== Number(id) &&
        item.serialNumber.toLowerCase() === updatedData.serialNumber.trim().toLowerCase()
    );
    if (duplicateSerial) {
      const error = new Error('Alt obiect din inventarul tău folosește deja acest număr de serie.');
      error.statusCode = 409;
      throw error;
    }

    items[index] = {
      ...items[index],
      name: updatedData.name.trim(),
      serialNumber: updatedData.serialNumber.trim(),
      value: updatedData.value,
      category: updatedData.category.trim(),
      purchaseDate: updatedData.purchaseDate,
      photo: updatedData.photo !== undefined ? updatedData.photo || null : items[index].photo
    };

    await writeItems(items);
    return items[index];
  });
}

async function deleteItem(id, userId) {
  return enqueueWrite(DATA_FILE, async () => {
    const items = await readItems();
    const index = items.findIndex((item) => item.id === Number(id) && item.userId === userId);

    if (index === -1) {
      const error = new Error('Obiectul nu a fost găsit.');
      error.statusCode = 404;
      throw error;
    }

    items.splice(index, 1);
    await writeItems(items);
  });
}

module.exports = {
  getAllItems,
  createItem,
  updateItem,
  deleteItem
};
