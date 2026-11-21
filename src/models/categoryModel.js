const { getDb } = require('../db/connection');

function findAll() {
  const db = getDb();
  return db
    .prepare(
      `SELECT c.id, c.nombre, c.descripcion, c.activo,
              COUNT(CASE WHEN p.estado = 'ACTIVO' THEN 1 END) AS total_productos
       FROM categorias c
       LEFT JOIN productos p ON p.categoria_id = c.id
       GROUP BY c.id
       ORDER BY c.nombre ASC`
    )
    .all();
}

function findById(id) {
  const db = getDb();
  return db.prepare('SELECT id, nombre, descripcion, activo FROM categorias WHERE id = ?').get(id);
}

function findByName(nombre) {
  const db = getDb();
  return db
    .prepare('SELECT id, nombre, descripcion, activo FROM categorias WHERE LOWER(nombre) = LOWER(?)')
    .get(nombre);
}

function create({ nombre, descripcion = '' }) {
  const db = getDb();
  const res = db
    .prepare('INSERT INTO categorias (nombre, descripcion, activo) VALUES (?, ?, 1)')
    .run(nombre.trim(), descripcion.trim());
  return findById(Number(res.lastInsertRowid));
}

module.exports = {
  findAll,
  findById,
  findByName,
  create
};