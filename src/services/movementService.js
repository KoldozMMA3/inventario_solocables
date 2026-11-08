const { withTransaction } = require('../db/connection');
const productModel = require('../models/productModel');
const movementModel = require('../models/movementModel');
const AppError = require('../utils/appError');
const { convertToBaseUnit, roundQuantity } = require('../utils/units');
const { toCsv } = require('../utils/csvParser');

function registerMovement(payload, usuarioId) {
  const productoId = Number(payload.producto_id);
  const tipo = String(payload.tipo || '').toUpperCase().trim();
  const cantidad = Number(payload.cantidad);
  const referencia = String(payload.referencia || '').trim();
  const observacion = String(payload.observacion || '').trim();
  const fechaCustom = payload.fecha ? String(payload.fecha).trim() : null;

  if (!Number.isInteger(productoId) || productoId <= 0) {
    throw new AppError('Debe seleccionar un cable valido.', 400);
  }
  if (!['ENTRADA', 'SALIDA'].includes(tipo)) {
    throw new AppError('El tipo de movimiento debe ser ENTRADA o SALIDA.', 400);
  }
  if (!Number.isFinite(cantidad) || cantidad <= 0) {
    throw new AppError('La cantidad debe ser un valor numerico mayor a cero.', 400);
  }

  return withTransaction((db) => {
    const product = db
      .prepare('SELECT * FROM productos WHERE id = ?')
      .get(productoId);

    if (!product) {
      throw new AppError('El cable seleccionado no existe.', 404);
    }

    if (product.estado !== 'ACTIVO') {
      throw new AppError(
        `El cable ${product.codigo} se encuentra INACTIVO (baja logica) y no admite nuevos movimientos.`,
        400
      );
    }

    let conversion;
    try {
      conversion = convertToBaseUnit(cantidad, payload.unidad_operacion, product);
    } catch (err) {
      throw new AppError(err.message, 400);
    }

    const stockAnterior = roundQuantity(product.stock_actual);
    const delta = conversion.cantidadAplicada;
    const stockPosterior =
      tipo === 'ENTRADA'
        ? roundQuantity(stockAnterior + delta)
        : roundQuantity(stockAnterior - delta);

    if (tipo === 'SALIDA' && stockPosterior < 0) {
      let detalleExtra = '';
      if ((product.unidad_venta === 'BOBINA' || product.unidad_venta === 'ROLLO') && conversion.unidadOperacion === 'METRO') {
        const metrosDisponibles = roundQuantity(stockAnterior * product.longitud);
        detalleExtra = ` (equivale a ${metrosDisponibles} metros disponibles)`;
      }
      throw new AppError(
        `Stock insuficiente para ${product.codigo}. Disponible: ${stockAnterior} ${product.unidad_venta}${detalleExtra}. No se permiten saldos negativos.`,
        400
      );
    }

    db.prepare(
      "UPDATE productos SET stock_actual = ?, actualizado_en = datetime('now', 'localtime') WHERE id = ?"
    ).run(stockPosterior, productoId);

    const obsFinal = conversion.notaConversion
      ? observacion
        ? `${observacion} [${conversion.notaConversion}]`
        : conversion.notaConversion
      : observacion;

    const sqlInsert = fechaCustom
      ? `INSERT INTO movimientos (
           fecha, producto_id, tipo, cantidad, unidad_operacion,
           cantidad_aplicada, stock_anterior, stock_posterior,
           referencia, observacion, usuario_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      : `INSERT INTO movimientos (
           producto_id, tipo, cantidad, unidad_operacion,
           cantidad_aplicada, stock_anterior, stock_posterior,
           referencia, observacion, usuario_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const params = fechaCustom
      ? [
          fechaCustom,
          productoId,
          tipo,
          roundQuantity(cantidad),
          conversion.unidadOperacion,
          delta,
          stockAnterior,
          stockPosterior,
          referencia,
          obsFinal,
          usuarioId
        ]
      : [
          productoId,
          tipo,
          roundQuantity(cantidad),
          conversion.unidadOperacion,
          delta,
          stockAnterior,
          stockPosterior,
          referencia,
          obsFinal,
          usuarioId
        ];

    const res = db.prepare(sqlInsert).run(...params);
    const insertedId = Number(res.lastInsertRowid);

    const movimiento = db
      .prepare(
        `SELECT m.*, p.codigo AS producto_codigo, p.descripcion AS producto_descripcion,
                p.unidad_venta AS producto_unidad, u.nombre_completo AS usuario_nombre
         FROM movimientos m
         INNER JOIN productos p ON p.id = m.producto_id
         INNER JOIN usuarios u ON u.id = m.usuario_id
         WHERE m.id = ?`
      )
      .get(insertedId);

    const productoActualizado = productModel.findById(productoId);
    return {
      movimiento,
      producto: productoActualizado
    };
  });
}

function listMovements(filters) {
  return movementModel.findAll(filters);
}

function getStockReport(filters = {}) {
  const productos = productModel.findAll({
    estado: filters.estado || 'ACTIVO',
    categoria_id: filters.categoria_id
  });
  const valorTotal = Math.round(
    productos.reduce((acc, p) => acc + p.stock_actual * p.precio_unitario, 0) * 100
  ) / 100;

  return {
    generado_en: new Date().toISOString(),
    total_items: productos.length,
    total_criticos: productos.filter((p) => p.alerta_stock_bajo === 1).length,
    valor_total_pen: valorTotal,
    items: productos
  };
}

function getRestockReport() {
  const alertas = productModel.findAll({ solo_alertas: true }).map((p) => {
    const sugerido = roundQuantity(Math.max(1, p.stock_minimo * 2 - p.stock_actual));
    const costoEstimado = Math.round(sugerido * p.precio_unitario * 100) / 100;
    return {
      ...p,
      deficit: roundQuantity(Math.max(0, p.stock_minimo - p.stock_actual)),
      cantidad_sugerida: sugerido,
      costo_reposicion_estimado: costoEstimado
    };
  });

  const inversionEstimada = Math.round(
    alertas.reduce((acc, a) => acc + a.costo_reposicion_estimado, 0) * 100
  ) / 100;

  return {
    generado_en: new Date().toISOString(),
    total_criticos: alertas.length,
    inversion_estimada_pen: inversionEstimada,
    items: alertas
  };
}

function getMovementsReport(filters = {}) {
  const movimientos = movementModel.findAll({ ...filters, limit: 1000 });
  const entradas = movimientos.filter((m) => m.tipo === 'ENTRADA');
  const salidas = movimientos.filter((m) => m.tipo === 'SALIDA');
  return {
    generado_en: new Date().toISOString(),
    total_registros: movimientos.length,
    total_entradas: entradas.length,
    total_salidas: salidas.length,
    items: movimientos
  };
}

function exportReportCsv(tipo, filters = {}) {
  if (tipo === 'existencias') {
    const data = getStockReport(filters);
    const headers = [
      { key: 'codigo', label: 'Codigo' },
      { key: 'descripcion', label: 'Descripcion' },
      { key: 'tipo_cable', label: 'Categoria' },
      { key: 'marca', label: 'Marca' },
      { key: 'calibre_medida', label: 'Calibre / Medida' },
      { key: 'longitud', label: 'Longitud (m)' },
      { key: 'unidad_venta', label: 'Unidad Venta' },
      { key: 'precio_unitario', label: 'Precio Unitario (S/)' },
      { key: 'stock_actual', label: 'Stock Actual' },
      { key: 'stock_minimo', label: 'Stock Minimo' },
      { key: 'ubicacion', label: 'Ubicacion Fisica' },
      { key: 'estado', label: 'Estado' }
    ];
    return {
      filename: `reporte_existencias_forza_${new Date().toISOString().slice(0, 10)}.csv`,
      csv: toCsv(headers, data.items)
    };
  }

  if (tipo === 'reposicion') {
    const data = getRestockReport();
    const headers = [
      { key: 'codigo', label: 'Codigo' },
      { key: 'descripcion', label: 'Descripcion' },
      { key: 'marca', label: 'Marca' },
      { key: 'ubicacion', label: 'Ubicacion Fisica' },
      { key: 'unidad_venta', label: 'Unidad' },
      { key: 'stock_actual', label: 'Stock Actual' },
      { key: 'stock_minimo', label: 'Stock Minimo' },
      { key: 'deficit', label: 'Deficit' },
      { key: 'cantidad_sugerida', label: 'Reposicion Sugerida' },
      { key: 'costo_reposicion_estimado', label: 'Costo Estimado (S/)' }
    ];
    return {
      filename: `reporte_reposicion_forza_${new Date().toISOString().slice(0, 10)}.csv`,
      csv: toCsv(headers, data.items)
    };
  }

  if (tipo === 'movimientos') {
    const data = getMovementsReport(filters);
    const headers = [
      { key: 'fecha', label: 'Fecha y Hora' },
      { key: 'tipo', label: 'Tipo' },
      { key: 'producto_codigo', label: 'Codigo Cable' },
      { key: 'producto_descripcion', label: 'Descripcion' },
      { key: 'cantidad', label: 'Cantidad Registrada' },
      { key: 'unidad_operacion', label: 'Unidad Operacion' },
      { key: 'cantidad_aplicada', label: 'Cantidad Base Aplicada' },
      { key: 'stock_anterior', label: 'Stock Anterior' },
      { key: 'stock_posterior', label: 'Stock Posterior' },
      { key: 'referencia', label: 'Referencia' },
      { key: 'observacion', label: 'Observacion' },
      { key: 'usuario_nombre', label: 'Responsable' }
    ];
    return {
      filename: `reporte_kardex_forza_${new Date().toISOString().slice(0, 10)}.csv`,
      csv: toCsv(headers, data.items)
    };
  }

  throw new AppError('Tipo de reporte no soportado para exportacion.', 400);
}

module.exports = {
  registerMovement,
  listMovements,
  getStockReport,
  getRestockReport,
  getMovementsReport,
  exportReportCsv
};