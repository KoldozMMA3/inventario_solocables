const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');

const config = {
  port: Number(process.env.PORT) || 3005,
  nodeEnv: process.env.NODE_ENV || 'development',
  dbPath: process.env.DB_PATH
    ? path.resolve(ROOT_DIR, process.env.DB_PATH)
    : path.join(ROOT_DIR, 'database', 'inventario_forza.db'),
  backupDir: process.env.BACKUP_DIR
    ? path.resolve(ROOT_DIR, process.env.BACKUP_DIR)
    : path.join(ROOT_DIR, 'backups'),
  sessionTtlHours: Number(process.env.SESSION_TTL_HOURS) || 12,
  autoBackupIntervalHours: Number(process.env.AUTO_BACKUP_INTERVAL_HOURS) || 24,
  company: {
    name: 'Solo Cables Forza',
    ruc: '20606979771',
    city: 'Arequipa - Peru'
  }
};

module.exports = config;