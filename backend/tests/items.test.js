const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../app');

const DATA_FILE = path.join(__dirname, '../data/items.json');
let initialData = '';

beforeAll(async () => {
  initialData = await fs.readFile(DATA_FILE, 'utf8');
});

afterAll(async () => {
  await fs.writeFile(DATA_FILE, initialData, 'utf8');
});

describe('API Inventar - /api/items', () => {
  let createdItemId;

  test('1. GET /api/items -> returnează 200 și { success: true, data: [...] }', async () => {
    const res = await request(app).get('/api/items');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('2. POST /api/items valid -> returnează 201 și { success: true, data: {...} }', async () => {
    const newItem = {
      name: 'Monitor Dell Test',
      serialNumber: 'TEST-SN-999',
      value: 1200,
      category: 'Periferice',
      purchaseDate: '2026-11-18'
    };

    const res = await request(app).post('/api/items').send(newItem);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.name).toBe('Monitor Dell Test');
    createdItemId = res.body.data.id;
  });

  test('3. POST /api/items invalid (valoare negativă / dată invalidă) -> returnează 400', async () => {
    const invalidItem = {
      name: 'Monitor',
      serialNumber: 'TEST-ERR',
      value: -50,
      category: 'Test',
      purchaseDate: '2026-02-30'
    };

    const res = await request(app).post('/api/items').send(invalidItem);
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body).toHaveProperty('message');
  });

  test('4. POST /api/items cu serial duplicat -> returnează 409', async () => {
    const duplicateItem = {
      name: 'Alt Monitor',
      serialNumber: 'TEST-SN-999',
      value: 900,
      category: 'Periferice',
      purchaseDate: '2026-11-18'
    };

    const res = await request(app).post('/api/items').send(duplicateItem);
    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('5. PUT /api/items/:id -> returnează 200 și actualizează obiectul', async () => {
    const updatedData = {
      name: 'Monitor Dell Actualizat',
      serialNumber: 'TEST-SN-999',
      value: 1350,
      category: 'Periferice',
      purchaseDate: '2026-11-18'
    };

    const res = await request(app).put(`/api/items/${createdItemId}`).send(updatedData);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Monitor Dell Actualizat');
  });

  test('6. DELETE /api/items/:id -> returnează 204', async () => {
    const res = await request(app).delete(`/api/items/${createdItemId}`);
    expect(res.statusCode).toBe(204);
  });

  test('7. ID invalid în URL -> returnează 400, iar ID inexistent -> returnează 404', async () => {
    const resInvalid = await request(app).delete('/api/items/abc');
    expect(resInvalid.statusCode).toBe(400);
    expect(resInvalid.body.success).toBe(false);

    const resNotFound = await request(app).delete('/api/items/999999');
    expect(resNotFound.statusCode).toBe(404);
    expect(resNotFound.body.success).toBe(false);
  });
});
