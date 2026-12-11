const config = require('./config/env');
const { initDatabase, closeDatabase } = require('./db/connection');
const { seedDatabase } = require('./db/seed');
const backupService = require('./services/backupService');
const { createApp } = require('./app');

initDatabase();
seedDatabase({ quiet: false, createInitialBackup: true });

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`Sistema de Inventario - ${config.company.name} (RUC: ${config.company.ruc})`);
  console.log(`Servidor activo en http://localhost:${config.port}`);
});

// Respaldo automatico periodico (RNF04 / R05)
const intervalMs = Math.max(1, config.autoBackupIntervalHours) * 60 * 60 * 1000;
const backupTimer = setInterval(() => {
  try {
    backupService.createBackup({
      tipo: 'AUTOMATICO',
      observacion: 'Respaldo periodico programado del servidor'
    });
  } catch (err) {
    console.error('Error en respaldo automatico programado:', err.message);
  }
}, intervalMs);
backupTimer.unref();

function shutdown() {
  clearInterval(backupTimer);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);