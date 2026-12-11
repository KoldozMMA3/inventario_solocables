const fs = require('fs');
const path = require('path');
const { initDatabase, closeDatabase } = require('../db/connection');
const inventoryService = require('../services/inventoryService');

const targetFile =
  process.argv[2] ||
  path.join(__dirname, '..', '..', 'data', 'plantilla_catalogo_forza.csv');

if (!fs.existsSync(targetFile)) {
  console.error(`No se encontro el archivo CSV: ${targetFile}`);
  process.exit(1);
}

initDatabase();
const csvText = fs.readFileSync(targetFile, 'utf8');
const summary = inventoryService.importCatalogFromCsv(csvText, { dryRun: false });
console.log('Resultado de importacion:', JSON.stringify(summary, null, 2));
closeDatabase();