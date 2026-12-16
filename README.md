# Inventory Manager

Proiectul 6 – Evidența inventarului, disciplina Dezvoltarea sistemelor Web.

Aplicația permite utilizatorilor să înregistreze și să gestioneze obiectele din inventarul personal, să urmărească valoarea acestora și să genereze rapoarte.

## 1. Linkuri

- Aplicația: https://inventory-manager-mpc2.netlify.app
- API: https://inventory-manager-production-5577a245.up.railway.app
- GitHub: https://github.com/victoriapuica03/inventory-manager

## 2. Tehnologii și arhitectură

Frontend: React 19, Vite, React Router, Axios, Tailwind CSS, Chart.js și jsPDF.

Backend: Node.js, Express 5, bcryptjs, JWT, Helmet, CORS și fișiere JSON.

```mermaid
flowchart LR
    U[Utilizator] --> F[Frontend React - Netlify]
    F <-->|HTTPS / REST API / JSON| B[Backend Express - Railway]
    B --> M[Middleware: autentificare si validare]
    M --> S[Servicii: utilizatori si inventar]
    S <--> D[(users.json si items.json)]
```

Frontendul afișează interfața și efectuează cereri HTTP prin Axios. Backendul validează datele, verifică tokenul JWT și gestionează fișierele JSON prin servicii. Inventarul este separat pe utilizatori.

Structura principală:

```text
inventory-manager/
  backend/
    data/          # fisierele JSON
    middleware/    # validare, autentificare, erori
    routes/        # rutele API
    services/      # logica si accesul la date
    tests/         # teste Jest si Supertest
    app.js
    server.js
  frontend/
    public/
    src/
      components/  # paginile si componentele React
      context/     # sesiunea utilizatorului
      services/    # cererile HTTP cu Axios
      utils/       # functii pentru validare, filtrare, sortare si PDF
      test/        # configurarea testelor
  docs/
    backend-api.md
```

## 3. Funcționalități

- Înregistrare, autentificare și deconectare; inventar propriu fiecărui utilizator.
- Adăugare, editare și ștergere de obiecte, cu validarea datelor și confirmarea ștergerii.
- Căutare după denumire sau serie, filtrare după interval valoric și sortare după coloane.
- Calculul valorii totale și evidențierea obiectelor cu valoare peste 500 RON.
- Adăugarea fotografiilor JPEG, PNG sau WebP, cu previzualizare prin FileReader și limită de 2 MB; stocare în format Base64.
- Import dintr-un fișier JSON, cu validarea obiectelor și raportarea erorilor.
- Panou principal cu grafice cu bare pentru numărul și valoarea obiectelor pe categorii.
- Raport HTML pentru tipărire, export CSV prin API și raport PDF generat cu jsPDF.
- Interfață responsive pentru desktop și mobil.

## 4. Modelul de date

Datele sunt salvate în două fișiere JSON. Fiecare utilizator poate avea mai multe obiecte; legătura se realizează prin `Item.userId = User.id`.

### User (users.json)

| Câmp | Tip | Descriere |
| --- | --- | --- |
| id | number | Identificator unic, generat pe server |
| name | string | Numele utilizatorului |
| email | string | Adresă de email unică |
| password | string | Hash-ul parolei, obținut cu bcryptjs |

### Item (items.json)

| Câmp | Tip | Descriere |
| --- | --- | --- |
| id | number | Identificator unic, generat pe server |
| userId | number | Identificatorul proprietarului |
| name | string | Denumirea obiectului |
| serialNumber | string | Numărul de serie, unic în inventarul utilizatorului |
| value | number | Valoarea estimată în RON, mai mare sau egală cu zero |
| category | string | Categoria obiectului |
| purchaseDate | string | Data achiziției, în format YYYY-MM-DD |
| photo | string sau null | Fotografie Base64, opțională |

Valorile monetare sunt stocate ca numere și sunt formatate în interfață prin `Intl.NumberFormat`.

## 5. API REST

Rutele de autentificare și verificarea stării API-ului sunt publice. Pentru toate rutele `/api/items` se transmite antetul `Authorization: Bearer <token>`.

| Metodă | Cale | Corpul cererii | Coduri HTTP principale |
| --- | --- | --- | --- |
| GET | /api/health | - | 200 |
| POST | /api/auth/register | name, email, password | 201, 400, 409 |
| POST | /api/auth/login | email, password | 200, 400, 401 |
| GET | /api/items | - | 200, 401 |
| POST | /api/items | name, serialNumber, value, category, purchaseDate, photo (opțional) | 201, 400, 401, 409 |
| PUT | /api/items/:id | name, serialNumber, value, category, purchaseDate, photo (opțional) | 200, 400, 401, 404, 409 |
| DELETE | /api/items/:id | - | 204, 400, 401, 404 |
| GET | /api/items/export.csv | - | 200, 401 |

Răspunsurile JSON de succes au formatul `{ "success": true, "data": ... }` (ruta `/api/health` returnează `success` și `message`, fără `data`). Erorile au formatul `{ "success": false, "message": "..." }`. Ștergerea cu succes returnează 204, fără corp. Exportul CSV returnează `Content-Type: text/csv; charset=utf-8` și `Content-Disposition: attachment; filename="inventar.csv"`.

Codul 500 indică o eroare internă, tratată prin middleware-ul centralizat. Pentru un obiect inexistent sau care aparține altui utilizator se returnează 404. La autentificare serverul generează un token JWT valabil 24 de ore.

Exemplu de corp pentru adăugarea unui obiect:

```json
{
  "name": "Laptop",
  "serialNumber": "LAP-001",
  "value": 2500,
  "category": "Electronice",
  "purchaseDate": "2026-11-18",
  "photo": null
}
```

## 6. Instalare și pornire locală

Este necesar Node.js 24 LTS și npm.

Clonarea proiectului:

```cmd
git clone https://github.com/victoriapuica03/inventory-manager.git
cd inventory-manager
```

### Backend

În primul terminal:

```cmd
cd backend
npm ci
```

Copiați `backend/.env.example` în `backend/.env`, dacă nu există deja. Introduceți în `JWT_SECRET` o cheie secretă proprie, diferită de cea din exemplu. Nu publicați fișierul `.env`.

```cmd
npm start
```

API-ul local: http://localhost:5000.

### Frontend

În al doilea terminal, pornind din directorul principal al proiectului:

```cmd
cd frontend
npm ci
```

Copiați `frontend/.env.example` în `frontend/.env`, dacă nu există deja, și păstrați `VITE_API_URL=http://localhost:5000` pentru utilizare locală.

```cmd
npm run dev
```

Aplicația locală: http://localhost:5173.

## 7. Variabile de mediu

| Fișier / serviciu | Variabilă | Rol |
| --- | --- | --- |
| Backend | PORT | Portul serverului; implicit 5000 |
| Backend | CORS_ORIGIN | Originea frontendului permisă; implicit http://localhost:5173 |
| Backend | JWT_SECRET | Cheie secretă pentru semnarea și verificarea JWT; obligatorie |
| Backend | DATA_DIR | Directorul fișierelor JSON; dacă lipsește, se utilizează backend/data |
| Frontend | VITE_API_URL | Adresa de bază a API-ului, fără /api la final |

Fișierele `.env.example` conțin modele de configurare. Fișierele `.env` și cheia secretă reală nu se includ în arhiva de predare sau în Git.

## 8. Publicarea aplicației

Frontendul este publicat pe Netlify din branch-ul `main`, cu următoarele setări:

- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist` (relativ la directorul de bază)
- Node.js: 24
- VITE_API_URL: `https://inventory-manager-production-5577a245.up.railway.app`

Fișierul `frontend/public/_redirects` permite accesul direct la rutele aplicației React.

Backendul este publicat pe Railway, iar `CORS_ORIGIN` este configurată pentru `https://inventory-manager-mpc2.netlify.app`. Pentru stocarea persistentă pe Railway, un volum trebuie montat, iar `DATA_DIR` trebuie să indice directorul montat. Codul permite această configurare. Cheia JWT este păstrată doar pe server.

## 9. Testare

Backend: 5 teste Jest + Supertest, pentru autentificare, validare, imagini, protecția exportului CSV și separarea inventarelor. Se rulează într-o copie locală de test cu fișiere JSON de test, nu pe datele reale sau pe Railway. Se utilizează directorul local implicit de date.

```cmd
cd backend
npm ci
npm test
```

Frontend: 13 teste Vitest + React Testing Library, cu simularea cererilor Axios, pentru autentificare, inventar, căutare, formulare, validare și actualizarea obiectelor.

```cmd
cd frontend
npm ci
npm run test:run
npm run lint
npm run build
```

Aplicația a fost verificată și manual după publicare: acces public, autentificare, CRUD, căutare, filtrare, sortare, fotografii, rapoarte, export CSV/PDF, import JSON și separarea datelor între conturi.

Persistența datelor după repornirea serverului Railway nu a fost verificată printr-un test de repornire.
