require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('EROARE CRITICĂ: Variabila de mediu JWT_SECRET lipsește din .env!');
  process.exit(1);
}

const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serverul backend rulează pe http://localhost:${PORT}`);
});
