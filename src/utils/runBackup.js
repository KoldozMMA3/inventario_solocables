const { initDatabase, closeDatabase } = require('../db/connection');
const backupService = require('../services/backupService');

initDatabase();
const result = backupService.createBackup({
  tipo: 'AUTOMATICO',
  observacion: 'Respaldo programado ejecutado por script del servidor'
});
console.log(`Respaldo generado: ${result.nombre_archivo} (${result.tamano_bytes} bytes)`);
closeDatabase();