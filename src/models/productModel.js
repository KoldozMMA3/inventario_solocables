const { getDb } = require('../db/connection');

const BASE_SELECT = `
  SELECT p.id, p.codigo, p.descripcion, p.categoria_id, c.nombre AS tipo_cable,
         p.marca, p.calibre_medida, p.longitud, p.unidad_venta, p.precio_unitario,
         p.stock_actual, p.stock_minimo, p.ubicacion, p.estado,
         p.creado_en, p.actualizado_en,
         CASE WHEN p.estado = 'ACTIVO' AND p.stock_actual <= p.stock_minimo THEN 1 ELSE 0 END AS alerta_stock_bajo
  FROM productos p
  INNER JOIN categorias c ON c.id = p.categoria_id
`;

function findAll(filters = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (filters.q) {
    const term = `%${String(filters.q).trim()}%`;
    conditions.push(
      '(p.codigo LIKE ? OR p.descripcion LIKE ? OR p.marca LIKE ? OR p.calibre_medida LIKE ? OR c.nombre LIKE ? OR p.ubicacion LIKE ?)'
    );
    params.push(term, term, term, term, term, term);
  }

  if (filters.categoria_id) {
    conditions.push('p.categoria_id = ?');
    params.push(Number(filters.categoria_id));
  }

  if (filters.marca) {
    conditions.push('LOWER(p.marca) = LOWER(?)');
    params.push(String(filters.marca).trim());
  }

  if (filters.calibre) {
    conditions.push('p.calibre_medida LIKE ?');
    params.push(`%${String(filters.calibre).trim()}%`);
  }

  if (filters.estado && filters.estado !== 'TODOS') {
    conditions.push('p.estado = ?');
    params.push(String(filters.estado).toUpperCase());
  }

  if (filters.solo_alertas === true || filters.solo_alertas === '1' || filters.solo_alertas === 'true') {
    conditions.push("p.estado = 'ACTIVO' AND p.stock_actual <= p.stock_minimo");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `${BASE_SELECT} ${whereClause} ORDER BY alerta_stock_bajo DESC, p.codigo ASC`;
  return db.prepare(sql).all(...params);
}

function findById(id) {
  const db = getDb();
  return db.prepare(`${BASE_SELECT} WHERE p.id = ?`).get(Number(id));
}

function findByCode(codigo) {
  const db = getDb();
  return db.prepare(`${BASE_SELECT} WHERE UPPER(p.codigo) = UPPER(?)`).get(String(codigo).trim());
}

function getDistinctBrands() {
  const db = getDb();
  return db
    .prepare('SELECT DISTINCT marca FROM productos ORDER BY marca ASC')
    .all()
    .map((r) => r.marca);
}

function create(data) {
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO productos (
        codigo, descripcion, categoria_id, marca, calibre_medida,
        longitud, unidad_venta, precio_unitario, stock_actual,
        stock_minimo, ubicacion, estado
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.codigo,
      data.descripcion,
      data.categoria_id,
      data.marca,
      data.calibre_medida,
      data.longitud,
      data.unidad_venta,
      data.precio_unitario,
      data.stock_actual,
      data.stock_minimo,
      data.ubicacion,
      data.estado || 'ACTIVO'
    );
  return findById(Number(res.lastInsertRowid));
}

function update(id, data) {
  const db = getDb();
  db.prepare(
    `UPDATE productos
     SET codigo = ?, descripcion = ?, categoria_id = ?, marca = ?,
         calibre_medida = ?, longitud = ?, unidad_venta = ?,
         precio_unitario = ?, stock_minimo = ?, ubicacion = ?,
         estado = ?, actualizado_en = datetime('now', 'localtime')
     WHERE id = ?`
  ).run(
    data.codigo,
    data.descripcion,
    data.categoria_id,
    data.marca,
    data.calibre_medida,
    data.longitud,
    data.unidad_venta,
    data.precio_unitario,
    data.stock_minimo,
    data.ubicacion,
    data.estado,
    Number(id)
  );
  return findById(id);
}

function updateStockMinimo(id, stockMinimo) {
  const db = getDb();
  db.prepare(
    "UPDATE productos SET stock_minimo = ?, actualizado_en = datetime('now', 'localtime') WHERE id = ?"
  ).run(Number(stockMinimo), Number(id));
  return findById(id);
}

function updateEstado(id, estado) {
  const db = getDb();
  db.prepare(
    "UPDATE productos SET estado = ?, actualizado_en = datetime('now', 'localtime') WHERE id = ?"
  ).run(estado, Number(id));
  return findById(id);
}

function getSummaryStats() {
  const db = getDb();
  const totals = db
    .prepare(
      `SELECT
         COUNT(*) AS total_registros,
         SUM(CASE WHEN estado = 'ACTIVO' THEN 1 ELSE 0 END) AS total_activos,
         SUM(CASE WHEN estado = 'INACTIVO' THEN 1 ELSE 0 END) AS total_inactivos,
         SUM(CASE WHEN estado = 'ACTIVO' AND stock_actual <= stock_minimo THEN 1 ELSE 0 END) AS total_alertas,
         SUM(CASE WHEN estado = 'ACTIVO' AND stock_actual = 0 THEN 1 ELSE 0 END) AS sin_stock,
         ROUND(COALESCE(SUM(CASE WHEN estado = 'ACTIVO' THEN stock_actual * precio_unitario ELSE 0 END), 0), 2) AS valor_inventario
       FROM productos`
    )
    .get();

  const porCategoria = db
    .prepare(
      `SELECT c.nombre AS categoria,
              COUNT(p.id) AS productos,
              ROUND(COALESCE(SUM(p.stock_actual), 0), 2) AS stock_total,
              SUM(CASE WHEN p.stock_actual <= p.stock_minimo THEN 1 ELSE 0 END) AS alertas,
              ROUND(COALESCE(SUM(p.stock_actual * p.precio_unitario), 0), 2) AS valor
       FROM categorias c
       LEFT JOIN productos p ON p.categoria_id = c.id AND p.estado = 'ACTIVO'
       GROUP BY c.id
       ORDER BY productos DESC, c.nombre ASC`
    )
    .all();

  return { totals, porCategoria };
}

module.exports = {
  findAll,
  findById,
  findByCode,
  getDistinctBrands,
  create,
  update,
  updateStockMinimo,
  updateEstado,
  getSummaryStats
};