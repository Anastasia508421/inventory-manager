process.env.JWT_SECRET = 'test_secret_key_for_jest';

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

describe('API Auth, Securitate & Izolare Utilizatori', () => {
  let tokenUser1 = '';
  let tokenUser2 = '';
  let user1ItemId;

  test('1. Înregistrare și autentificare pentru 2 utilizatori + validare tipuri date', async () => {
    // Validare tipuri greșite la register
    const badReg = await request(app).post('/api/auth/register').send({
      name: 12345,
      email: ['invalid'],
      password: '123'
    });
    expect(badReg.statusCode).toBe(400);

    // User 1
    await request(app).post('/api/auth/register').send({
      name: 'User Unu',
      email: 'user1@test.com',
      password: 'parola123'
    });
    const login1 = await request(app).post('/api/auth/login').send({
      email: 'user1@test.com',
      password: 'parola123'
    });
    expect(login1.statusCode).toBe(200);
    tokenUser1 = login1.body.data.token;

    // User 2
    await request(app).post('/api/auth/register').send({
      name: 'User Doi',
      email: 'user2@test.com',
      password: 'parola123'
    });
    const login2 = await request(app).post('/api/auth/login').send({
      email: 'user2@test.com',
      password: 'parola123'
    });
    expect(login2.statusCode).toBe(200);
    tokenUser2 = login2.body.data.token;
  });

  test('2. Validare strictă a valorii (respinge string-uri) și a conținutului imaginii', async () => {
    // Valoare transmisă ca string în loc de number -> 400
    const badValueRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({
        name: 'Laptop',
        serialNumber: 'SN-100',
        value: '3500',
        category: 'IT',
        purchaseDate: '2026-11-18'
      });
    expect(badValueRes.statusCode).toBe(400);

    // Prefix PNG fals cu conținut text -> 400
    const fakePngRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({
        name: 'Laptop',
        serialNumber: 'SN-100',
        value: 3500,
        category: 'IT',
        purchaseDate: '2026-11-18',
        photo: 'data:image/png;base64,VGVzdEZha2VJbWFnZUNvbnRlbnQ='
      });
    expect(fakePngRes.statusCode).toBe(400);
  });

  test('3. User 1 creează obiect cu poză validă și formulă în nume (protecție CSV)', async () => {
    const validPngBase64 =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({
        name: '=SUM(1,2) Monitor',
        serialNumber: 'U1-SN-001',
        value: 1500,
        category: 'Periferice',
        purchaseDate: '2026-11-18',
        photo: validPngBase64
      });

    expect(res.statusCode).toBe(201);
    user1ItemId = res.body.data.id;

    // Verifică protecția împotriva formulelor în export.csv
    const csvRes = await request(app)
      .get('/api/items/export.csv')
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(csvRes.statusCode).toBe(200);
    expect(csvRes.text).toContain('"\'=SUM(1,2) Monitor"');
  });

  test('4. Separarea inventarelor: User 2 nu vede, nu editează și nu șterge obiectele lui User 1', async () => {
    // GET User 2 nu conține obiectul lui User 1
    const getU2 = await request(app)
      .get('/api/items')
      .set('Authorization', `Bearer ${tokenUser2}`);
    expect(getU2.statusCode).toBe(200);
    expect(getU2.body.data.some((i) => i.id === user1ItemId)).toBe(false);

    // PUT User 2 pe obiectul lui User 1 -> 404
    const putU2 = await request(app)
      .put(`/api/items/${user1ItemId}`)
      .set('Authorization', `Bearer ${tokenUser2}`)
      .send({
        name: 'Hack',
        serialNumber: 'U1-SN-001',
        value: 100,
        category: 'Periferice',
        purchaseDate: '2026-11-18'
      });
    expect(putU2.statusCode).toBe(404);

    // DELETE User 2 pe obiectul lui User 1 -> 404
    const delU2 = await request(app)
      .delete(`/api/items/${user1ItemId}`)
      .set('Authorization', `Bearer ${tokenUser2}`);
    expect(delU2.statusCode).toBe(404);

    // Export CSV pentru User 2 nu conține obiectul lui User 1
    const csvU2 = await request(app)
      .get('/api/items/export.csv')
      .set('Authorization', `Bearer ${tokenUser2}`);
    expect(csvU2.statusCode).toBe(200);
    expect(csvU2.text).not.toContain('U1-SN-001');
  });

  test('5. User 1 își poate șterge propriul obiect', async () => {
    const delU1 = await request(app)
      .delete(`/api/items/${user1ItemId}`)
      .set('Authorization', `Bearer ${tokenUser1}`);
    expect(delU1.statusCode).toBe(204);
  });
});
