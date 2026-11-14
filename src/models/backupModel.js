const { getDb } = require('../db/connection');

function findAll() {
  const db = getDb();
  return db
    .prepare(
      `SELECT r.id, r.nombre_archivo, r.tamano_bytes, r.tipo, r.estado,
              r.observacion, r.creado_en, u.nombre_completo AS usuario_nombre
       FROM respaldos r
       LEFT JOIN usuarios u ON u.id = r.usuario_id
       ORDER BY r.id DESC
       LIMIT 50`
    )
    .all();
}

function findById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM respaldos WHERE id = ?').get(Number(id));
}

function create({ nombreArchivo, tamanoBytes, tipo, estado, observacion, usuarioId }) {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO respaldos (nombre_archivo, tamano_bytes, tipo, estado, observacion, usuario_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(nombreArchivo, tamanoBytes, tipo, estado, observacion || '', usuarioId || null);
  return findById(Number(res.lastInsertRowid));
}

module.exports = {
  findAll,
  findById,
  create
};