const path = require('path');
const express = require('express');
const apiRoutes = require('./routes/apiRoutes');
const errorHandler = require('./middlewares/errorMiddleware');

function createApp() {
  const app = express();

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Archivos estaticos de la interfaz web
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Rutas REST API
  app.use('/api', apiRoutes);

  // Manejo de rutas no encontradas en API
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'Endpoint no encontrado.' });
  });

  // Fallback SPA hacia index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  });

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };