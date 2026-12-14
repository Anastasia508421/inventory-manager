const express = require('express');
const router = express.Router();
const itemsService = require('../services/items.service');
const { validateId, validateItem } = require('../middleware/validateItem');

function escapeCsvField(field) {
  let str = String(field);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const items = await itemsService.getAllItems(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/export.csv
router.get('/export.csv', async (req, res, next) => {
  try {
    const items = await itemsService.getAllItems(req.user.id);
    const headers = ['ID,Nume,Numar Serie,Valoare,Categorie,Data Achizitiei'];
    const rows = items.map((item) => {
      return `${item.id},${escapeCsvField(item.name)},${escapeCsvField(item.serialNumber)},${item.value},${escapeCsvField(item.category)},${escapeCsvField(item.purchaseDate)}`;
    });

    const csvContent = '\uFEFF' + [headers, ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="inventar.csv"');
    res.status(200).send(csvContent);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', validateItem, async (req, res, next) => {
  try {
    const created = await itemsService.createItem(req.body, req.user.id);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

// PUT /api/items/:id
router.put('/:id', validateId, validateItem, async (req, res, next) => {
  try {
    const updated = await itemsService.updateItem(req.params.id, req.body, req.user.id);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/items/:id
router.delete('/:id', validateId, async (req, res, next) => {
  try {
    await itemsService.deleteItem(req.params.id, req.user.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
