const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/auth.routes');
const itemsRoutes = require('./routes/items.routes');
const authMiddleware = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
  })
);
app.use(express.json({ limit: '3mb' }));

// Verificare stare server (health check)
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API online' });
});

// Rute publice de autentificare
app.use('/api/auth', authRoutes);

// Rute protejate pentru inventar
app.use('/api/items', authMiddleware, itemsRoutes);

// Ruta pentru endpoint-uri inexistente
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Ruta solicitată nu există.' });
});

// Middleware-ul centralizat de erori
app.use(errorHandler);

module.exports = app;
