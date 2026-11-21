const { getDb } = require('../db/connection');

function findByUsername(username) {
  const db = getDb();
  return db
    .prepare(
      'SELECT id, username, password_hash, nombre_completo, rol, activo, ultimo_acceso, creado_en FROM usuarios WHERE username = ?'
    )
    .get(username);
}

function findById(id) {
  const db = getDb();
  return db
    .prepare(
      'SELECT id, username, nombre_completo, rol, activo, ultimo_acceso, creado_en FROM usuarios WHERE id = ?'
    )
    .get(id);
}

function findAll() {
  const db = getDb();
  return db
    .prepare(
      'SELECT id, username, nombre_completo, rol, activo, ultimo_acceso, creado_en FROM usuarios ORDER BY id ASC'
    )
    .all();
}

function create({ username, passwordHash, nombreCompleto, rol }) {
  const db = getDb();
  const res = db
    .prepare(
      'INSERT INTO usuarios (username, password_hash, nombre_completo, rol, activo) VALUES (?, ?, ?, ?, 1)'
    )
    .run(username, passwordHash, nombreCompleto, rol);
  return findById(Number(res.lastInsertRowid));
}

function update(id, fields) {
  const db = getDb();
  const sets = [];
  const params = [];

  if (fields.nombreCompleto !== undefined) {
    sets.push('nombre_completo = ?');
    params.push(fields.nombreCompleto);
  }
  if (fields.rol !== undefined) {
    sets.push('rol = ?');
    params.push(fields.rol);
  }
  if (fields.activo !== undefined) {
    sets.push('activo = ?');
    params.push(fields.activo ? 1 : 0);
  }
  if (fields.passwordHash !== undefined) {
    sets.push('password_hash = ?');
    params.push(fields.passwordHash);
  }

  if (sets.length === 0) return findById(id);

  params.push(id);
  db.prepare(`UPDATE usuarios SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  return findById(id);
}

function updateLastLogin(id) {
  const db = getDb();
  db.prepare("UPDATE usuarios SET ultimo_acceso = datetime('now', 'localtime') WHERE id = ?").run(id);
}

function createSession(token, usuarioId, ttlHours) {
  const db = getDb();
  db.prepare(
    "INSERT INTO sesiones (token, usuario_id, expira_en) VALUES (?, ?, datetime('now', 'localtime', ?))"
  ).run(token, usuarioId, `+${Number(ttlHours)} hours`);
}

function findSessionWithUser(token) {
  const db = getDb();
  return db
    .prepare(
      `SELECT s.token, s.expira_en, u.id, u.username, u.nombre_completo, u.rol, u.activo
       FROM sesiones s
       INNER JOIN usuarios u ON u.id = s.usuario_id
       WHERE s.token = ? AND s.expira_en > datetime('now', 'localtime')`
    )
    .get(token);
}

function deleteSession(token) {
  const db = getDb();
  db.prepare('DELETE FROM sesiones WHERE token = ?').run(token);
}

function purgeExpiredSessions() {
  const db = getDb();
  db.prepare("DELETE FROM sesiones WHERE expira_en <= datetime('now', 'localtime')").run();
}

module.exports = {
  findByUsername,
  findById,
  findAll,
  create,
  update,
  updateLastLogin,
  createSession,
  findSessionWithUser,
  deleteSession,
  purgeExpiredSessions
};