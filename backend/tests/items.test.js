const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');
const app = require('../app');

const ITEMS_FILE = path.join(__dirname, '../data/items.json');
const USERS_FILE = path.join(__dirname, '../data/users.json');

let initialItems = '';
let initialUsers = '';

beforeAll(async () => {
  initialItems = await fs.readFile(ITEMS_FILE, 'utf8');
  initialUsers = await fs.readFile(USERS_FILE, 'utf8');
});

afterAll(async () => {
  await fs.writeFile(ITEMS_FILE, initialItems, 'utf8');
  await fs.writeFile(USERS_FILE, initialUsers, 'utf8');
});

describe('API Auth & Inventar - /api/auth & /api/items', () => {
  let token = '';
  let createdItemId;

  test('1. POST /api/auth/register & login -> creează cont și returnează token JWT', async () => {
    const userPayload = {
      name: 'Test User',
      email: 'test.inventar@example.com',
      password: 'parola123'
    };

    const regRes = await request(app).post('/api/auth/register').send(userPayload);
    expect(regRes.statusCode).toBe(201);
    expect(regRes.body.success).toBe(true);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: userPayload.email,
      password: userPayload.password
    });
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data).toHaveProperty('token');
    token = loginRes.body.data.token;
  });

  test('2. GET /api/items fără token -> returnează 401', async () => {
    const res = await request(app).get('/api/items');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('3. POST /api/items cu fotografie Base64 validă -> returnează 201', async () => {
    const validPngBase64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const newItem = {
      name: 'Monitor Dell Test',
      serialNumber: 'TEST-SN-999',
      value: 1200,
      category: 'Periferice',
      purchaseDate: '2026-11-18',
      photo: validPngBase64
    };

    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send(newItem);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.photo).toBe(validPngBase64);
    createdItemId = res.body.data.id;
  });

  test('4. POST /api/items cu format foto invalid -> returnează 400', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Monitor',
        serialNumber: 'TEST-ERR',
        value: 500,
        category: 'Periferice',
        purchaseDate: '2026-11-18',
        photo: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('5. POST /api/items cu serial duplicat la același user -> returnează 409', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Alt Monitor',
        serialNumber: 'TEST-SN-999',
        value: 900,
        category: 'Periferice',
        purchaseDate: '2026-11-18'
      });

    expect(res.statusCode).toBe(409);
  });

  test('6. PUT & DELETE /api/items/:id -> actualizează și șterge obiectul', async () => {
    const putRes = await request(app)
      .put(`/api/items/${createdItemId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Monitor Actualizat',
        serialNumber: 'TEST-SN-999',
        value: 1350,
        category: 'Periferice',
        purchaseDate: '2026-11-18',
        photo: null
      });

    expect(putRes.statusCode).toBe(200);
    expect(putRes.body.data.photo).toBeNull();

    const delRes = await request(app)
      .delete(`/api/items/${createdItemId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(delRes.statusCode).toBe(204);
  });
});
