const { getDb } = require('../db/connection');

function findAll(filters = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (filters.producto_id) {
    conditions.push('m.producto_id = ?');
    params.push(Number(filters.producto_id));
  }

  if (filters.tipo && (filters.tipo === 'ENTRADA' || filters.tipo === 'SALIDA')) {
    conditions.push('m.tipo = ?');
    params.push(filters.tipo);
  }

  if (filters.desde) {
    conditions.push('date(m.fecha) >= date(?)');
    params.push(filters.desde);
  }

  if (filters.hasta) {
    conditions.push('date(m.fecha) <= date(?)');
    params.push(filters.hasta);
  }

  if (filters.q) {
    const term = `%${String(filters.q).trim()}%`;
    conditions.push('(p.codigo LIKE ? OR p.descripcion LIKE ? OR m.observacion LIKE ? OR m.referencia LIKE ?)');
    params.push(term, term, term, term);
  }

  const limit = Math.min(Math.max(Number(filters.limit) || 200, 1), 1000);
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sql = `
    SELECT m.id, m.fecha, m.producto_id, p.codigo AS producto_codigo,
           p.descripcion AS producto_descripcion, p.unidad_venta AS producto_unidad,
           p.marca AS producto_marca, p.ubicacion AS producto_ubicacion,
           m.tipo, m.cantidad, m.unidad_operacion, m.cantidad_aplicada,
           m.stock_anterior, m.stock_posterior, m.referencia, m.observacion,
           m.usuario_id, u.nombre_completo AS usuario_nombre, u.username AS usuario_login
    FROM movimientos m
    INNER JOIN productos p ON p.id = m.producto_id
    INNER JOIN usuarios u ON u.id = m.usuario_id
    ${whereClause}
    ORDER BY m.fecha DESC, m.id DESC
    LIMIT ?
  `;

  return db.prepare(sql).all(...params, limit);
}

function getMovementStats() {
  const db = getDb();
  const summary = db
    .prepare(
      `SELECT
         COUNT(*) AS total_movimientos,
         SUM(CASE WHEN tipo = 'ENTRADA' THEN 1 ELSE 0 END) AS total_entradas,
         SUM(CASE WHEN tipo = 'SALIDA' THEN 1 ELSE 0 END) AS total_salidas,
         SUM(CASE WHEN date(fecha) = date('now', 'localtime') THEN 1 ELSE 0 END) AS movimientos_hoy
       FROM movimientos`
    )
    .get();

  const recientes = findAll({ limit: 8 });
  return { summary, recientes };
}

module.exports = {
  findAll,
  getMovementStats
};