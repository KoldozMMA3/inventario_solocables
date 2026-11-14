const backupService = require('../services/backupService');

function listBackups(req, res, next) {
  try {
    const respaldos = backupService.listBackups();
    return res.json({ total: respaldos.length, respaldos });
  } catch (err) {
    return next(err);
  }
}

function createBackup(req, res, next) {
  try {
    const { observacion } = req.body || {};
    const respaldo = backupService.createBackup({
      tipo: 'MANUAL',
      usuarioId: req.user.id,
      observacion
    });
    return res.status(201).json({ respaldo });
  } catch (err) {
    return next(err);
  }
}

function downloadBackup(req, res, next) {
  try {
    const { record, filePath } = backupService.getBackupFilePath(req.params.id);
    return res.download(filePath, record.nombre_archivo);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listBackups,
  createBackup,
  downloadBackup
};