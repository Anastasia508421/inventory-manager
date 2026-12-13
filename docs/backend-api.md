# Documentație Backend — Inventory Manager

## 1. Pornirea și testarea serverului

Din folderul `backend/`:

```bash
npm install
npm start
```

Serverul pornește implicit pe `http://localhost:5000`.

Pentru rularea testelor automate (Jest + Supertest):

```bash
npm test
```

## 2. Variabile de mediu (`.env`)

Modelul se află în `backend/.env.example`.

| Variabilă | Valoare implicită | Descriere |
| :--- | :--- | :--- |
| `PORT` | `5000` | Portul pe care ascultă serverul Express |
| `CORS_ORIGIN` | `http://localhost:5173` | Originea permisă pentru cererile frontend |
| `JWT_SECRET` | `cheie_secreta...` | Cheia secretă folosită pentru semnarea token-urilor JWT |

## 3. Autentificare (`/api/auth`)

Toate rutele de inventar (`/api/items/*`) sunt protejate și necesită header-ul HTTP:
`Authorization: Bearer <token>`

| Metodă | Endpoint | Body cerere | Răspuns succes |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `{ "name", "email", "password" }` (parolă min. 6 caractere) | `201 Created` (`{ success: true, data: { id, name, email } }`) |
| `POST` | `/api/auth/login` | `{ "email", "password" }` | `200 OK` (`{ success: true, data: { token, user } }`) |

Utilizatorii sunt salvați în `backend/data/users.json` cu parolele criptate prin `bcryptjs`.

## 4. Modelul de date (`Item`)

Datele sunt persistate local în fișierul `backend/data/items.json`. Fiecare obiect este asociat utilizatorului care l-a creat (`userId`).

```json
{
  "id": 1,
  "userId": 1,
  "name": "Laptop Lenovo",
  "serialNumber": "LEN-001",
  "value": 3500,
  "category": "Electronice",
  "purchaseDate": "2026-11-01",
  "photo": "data:image/png;base64,..."
}
```

| Câmp | Tip | Obligatoriu | Reguli de validare |
| :--- | :--- | :--- | :--- |
| `id` | `number` | Automat | Număr întreg pozitiv generat de server |
| `userId` | `number` | Automat | ID-ul utilizatorului extras din token-ul JWT |
| `name` | `string` | Da | Text nevid |
| `serialNumber` | `string` | Da | Text nevid, unic în inventarul utilizatorului curent |
| `value` | `number` | Da | Număr finit, mai mare sau egal cu `0` (RON) |
| `category` | `string` | Da | Text nevid |
| `purchaseDate` | `string` | Da | Dată calendaristică validă, format `YYYY-MM-DD` |
| `photo` | `string \| null` | Nu | Imagine Base64 (`image/jpeg`, `image/png` sau `image/webp`), maxim `2 MB` (limita JSON este `3mb`) |

## 5. Endpoint-uri Inventar (`/api/items`)

Toate rutele necesită autentificare (`Authorization: Bearer <token>`).

| Metodă | Endpoint | Descriere | Răspuns succes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/items` | Returnează lista obiectelor utilizatorului autentificat | `200 OK` (`{ success: true, data: [...] }`) |
| `POST` | `/api/items` | Adaugă un obiect nou (cu sau fără `photo`) | `201 Created` (`{ success: true, data: {...} }`) |
| `PUT` | `/api/items/:id` | Actualizează datele unui obiect al utilizatorului | `200 OK` (`{ success: true, data: {...} }`) |
| `DELETE` | `/api/items/:id` | Șterge un obiect al utilizatorului după `id` | `204 No Content` |
| `GET` | `/api/items/export.csv` | Descarcă inventarul utilizatorului în format CSV | `200 OK` (`text/csv`) |

## 6. Formatul răspunsurilor și Coduri HTTP

* **Succes (`200`, `201`):** `{ "success": true, "data": ... }`
* **Eroare (`400`, `401`, `404`, `409`, `500`):** `{ "success": false, "message": "Descrierea erorii" }`

| Cod HTTP | Semnificație în aplicație |
| :--- | :--- |
| `200 OK` | Autentificare, citire, actualizare sau export CSV realizate cu succes |
| `201 Created` | Cont utilizator sau obiect nou creat cu succes |
| `204 No Content` | Obiect șters cu succes |
| `400 Bad Request` | Date lipsă/invalide, fotografie invalidă (>2MB sau format greșit) sau `id` invalid |
| `401 Unauthorized` | Token JWT lipsă, invalid, expirat sau credențiale greșite la login |
| `404 Not Found` | Obiectul cu `id`-ul cerut nu există (sau aparține altui utilizator) |
| `409 Conflict` | Email deja înregistrat sau `serialNumber` duplicat în inventarul utilizatorului |
| `500 Internal Server Error` | Eroare internă a serverului |
