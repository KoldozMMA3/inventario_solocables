const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { getDb, getDbPath } = require('../db/connection');
const backupModel = require('../models/backupModel');
const AppError = require('../utils/appError');

function ensureBackupDir(customDir) {
  const dir = customDir ? path.resolve(customDir) : (process.env.BACKUP_DIR ? path.resolve(process.env.BACKUP_DIR) : config.backupDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function createBackup({ tipo = 'MANUAL', usuarioId = null, observacion = '', backupDir = null } = {}) {
  const dir = ensureBackupDir(backupDir);
  const db = getDb();
  const sourcePath = getDbPath();

  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '_',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0')
  ].join('');

  const fileName = `backup_inventario_forza_${stamp}.db`;
  const destPath = path.join(dir, fileName);

  try {
    // Asegurar volcado completo del WAL antes de copiar el archivo SQLite
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    fs.copyFileSync(sourcePath, destPath);
    const stats = fs.statSync(destPath);

    return backupModel.create({
      nombreArchivo: fileName,
      tamanoBytes: stats.size,
      tipo,
      estado: 'EXITOSO',
      observacion: observacion || `Copia de seguridad ${tipo.toLowerCase()} verificada`,
      usuarioId
    });
  } catch (err) {
    backupModel.create({
      nombreArchivo: fileName,
      tamanoBytes: 0,
      tipo,
      estado: 'ERROR',
      observacion: err.message,
      usuarioId
    });
    throw new AppError(`No se pudo generar la copia de seguridad: ${err.message}`, 500);
  }
}

function listBackups() {
  const dir = ensureBackupDir();
  return backupModel.findAll().map((item) => {
    const filePath = path.join(dir, item.nombre_archivo);
    return {
      ...item,
      disponible_disco: fs.existsSync(filePath)
    };
  });
}

function getBackupFilePath(id) {
  const record = backupModel.findById(id);
  if (!record) {
    throw new AppError('Registro de respaldo no encontrado.', 404);
  }
  const dir = ensureBackupDir();
  const filePath = path.join(dir, path.basename(record.nombre_archivo));
  if (!fs.existsSync(filePath)) {
    throw new AppError('El archivo de respaldo ya no se encuentra en el servidor.', 404);
  }
  return { record, filePath };
}

module.exports = {
  createBackup,
  listBackups,
  getBackupFilePath
};