const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const config = require('../config/env');

let activeDb = null;
let activeDbPath = null;

function initDatabase(customPath) {
  const targetPath = customPath ? path.resolve(customPath) : config.dbPath;
  if (activeDb && activeDbPath === targetPath) {
    return activeDb;
  }

  if (activeDb) {
    activeDb.close();
  }

  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 5000;');

  const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  activeDb = db;
  activeDbPath = targetPath;
  return activeDb;
}

function getDb() {
  if (!activeDb) {
    return initDatabase();
  }
  return activeDb;
}

function getDbPath() {
  return activeDbPath || config.dbPath;
}

function closeDatabase() {
  if (activeDb) {
    activeDb.close();
    activeDb = null;
    activeDbPath = null;
  }
}

function withTransaction(workFn) {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE;');
  try {
    const result = workFn(db);
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch (_) {
      // Sin accion adicional si la transaccion ya fue revertida
    }
    throw err;
  }
}

module.exports = {
  initDatabase,
  getDb,
  getDbPath,
  closeDatabase,
  withTransaction
};