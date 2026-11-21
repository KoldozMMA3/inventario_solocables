const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const AppError = require('../utils/appError');
const { VALID_UNITS, roundQuantity } = require('../utils/units');
const { parseCsv } = require('../utils/csvParser');

function validateProductPayload(payload, isUpdate = false) {
  const errors = [];

  const codigo = String(payload.codigo || '').trim().toUpperCase();
  const descripcion = String(payload.descripcion || '').trim();
  const categoriaId = Number(payload.categoria_id);
  const marca = String(payload.marca || '').trim();
  const calibreMedida = String(payload.calibre_medida || '').trim();
  const longitud = Number(payload.longitud);
  const unidadVenta = String(payload.unidad_venta || '').trim().toUpperCase();
  const precioUnitario = Number(payload.precio_unitario);
  const stockActual = payload.stock_actual !== undefined ? Number(payload.stock_actual) : 0;
  const stockMinimo = Number(payload.stock_minimo);
  const ubicacion = String(payload.ubicacion || '').trim();
  const estado = String(payload.estado || 'ACTIVO').trim().toUpperCase();

  if (!codigo || codigo.length < 3) errors.push('El codigo es obligatorio (minimo 3 caracteres).');
  if (!descripcion || descripcion.length < 4) errors.push('La descripcion tecnica es obligatoria.');
  if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
    errors.push('Debe seleccionar un tipo de cable / categoria valido.');
  } else if (!categoryModel.findById(categoriaId)) {
    errors.push('La categoria seleccionada no existe.');
  }
  if (!marca) errors.push('La marca es obligatoria.');
  if (!calibreMedida) errors.push('El calibre o medida es obligatorio.');
  if (!Number.isFinite(longitud) || longitud <= 0) {
    errors.push('La longitud debe ser un numero positivo.');
  }
  if (!VALID_UNITS.includes(unidadVenta)) {
    errors.push(`La unidad de venta debe ser una de: ${VALID_UNITS.join(', ')}.`);
  }
  if (!Number.isFinite(precioUnitario) || precioUnitario < 0) {
    errors.push('El precio unitario debe ser un numero mayor o igual a cero.');
  }
  if (!isUpdate && (!Number.isFinite(stockActual) || stockActual < 0)) {
    errors.push('El stock inicial debe ser mayor o igual a cero.');
  }
  if (!Number.isFinite(stockMinimo) || stockMinimo < 0) {
    errors.push('El stock minimo debe ser mayor o igual a cero.');
  }
  if (!ubicacion) {
    errors.push('La ubicacion fisica en estante/pasillo es obligatoria (SCC-001).');
  }
  if (!['ACTIVO', 'INACTIVO'].includes(estado)) {
    errors.push('El estado debe ser ACTIVO o INACTIVO.');
  }

  if (errors.length > 0) {
    throw new AppError(errors[0], 400, errors);
  }

  return {
    codigo,
    descripcion,
    categoria_id: categoriaId,
    marca,
    calibre_medida: calibreMedida,
    longitud: roundQuantity(longitud),
    unidad_venta: unidadVenta,
    precio_unitario: Math.round(precioUnitario * 100) / 100,
    stock_actual: roundQuantity(stockActual),
    stock_minimo: roundQuantity(stockMinimo),
    ubicacion,
    estado
  };
}

function listProducts(filters) {
  return productModel.findAll(filters);
}

function getProduct(id) {
  const product = productModel.findById(id);
  if (!product) {
    throw new AppError('Producto no encontrado.', 404);
  }
  return product;
}

function createProduct(payload) {
  const validated = validateProductPayload(payload, false);
  const existing = productModel.findByCode(validated.codigo);
  if (existing) {
    throw new AppError(
      `Ya existe un cable registrado con el codigo "${validated.codigo}".`,
      409
    );
  }
  return productModel.create(validated);
}

function updateProduct(id, payload) {
  const current = productModel.findById(id);
  if (!current) {
    throw new AppError('Producto no encontrado.', 404);
  }

  const validated = validateProductPayload(
    {
      ...current,
      ...payload
    },
    true
  );

  const byCode = productModel.findByCode(validated.codigo);
  if (byCode && byCode.id !== Number(id)) {
    throw new AppError(
      `El codigo "${validated.codigo}" ya pertenece a otro cable registrado.`,
      409
    );
  }

  return productModel.update(id, validated);
}

function updateMinimumStock(id, stockMinimo) {
  const current = productModel.findById(id);
  if (!current) {
    throw new AppError('Producto no encontrado.', 404);
  }
  const value = Number(stockMinimo);
  if (!Number.isFinite(value) || value < 0) {
    throw new AppError('El umbral de stock minimo debe ser un numero mayor o igual a cero.', 400);
  }
  return productModel.updateStockMinimo(id, roundQuantity(value));
}

function changeProductStatus(id, estado) {
  const current = productModel.findById(id);
  if (!current) {
    throw new AppError('Producto no encontrado.', 404);
  }
  const nextState = String(estado || '').toUpperCase().trim();
  if (!['ACTIVO', 'INACTIVO'].includes(nextState)) {
    throw new AppError('El estado debe ser ACTIVO o INACTIVO.', 400);
  }
  return productModel.updateEstado(id, nextState);
}

function listLowStockAlerts() {
  const items = productModel.findAll({ solo_alertas: true });
  return items.map((item) => ({
    ...item,
    deficit: roundQuantity(Math.max(0, item.stock_minimo - item.stock_actual)),
    reposicion_sugerida: roundQuantity(Math.max(1, item.stock_minimo * 2 - item.stock_actual))
  }));
}

function importCatalogFromCsv(csvText, { dryRun = false } = {}) {
  const rows = parseCsv(csvText);
  if (rows.length === 0) {
    throw new AppError('El archivo CSV no contiene registros validos para importar.', 400);
  }

  const summary = {
    total_filas: rows.length,
    insertados: 0,
    omitidos_duplicados: 0,
    errores: []
  };

  rows.forEach((row, index) => {
    const lineNum = index + 2;
    try {
      const catName = String(row.categoria || row.tipo_cable || '').trim();
      if (!catName) {
        throw new Error('Falta columna categoria.');
      }

      let cat = categoryModel.findByName(catName);
      if (!cat) {
        if (dryRun) {
          cat = { id: 1, nombre: catName };
        } else {
          cat = categoryModel.create({ nombre: catName, descripcion: 'Creada en carga inicial' });
        }
      }

      const code = String(row.codigo || '').trim().toUpperCase();
      if (!code) {
        throw new Error('Codigo vacio.');
      }

      if (productModel.findByCode(code)) {
        summary.omitidos_duplicados += 1;
        return;
      }

      const validated = validateProductPayload(
        {
          codigo: code,
          descripcion: row.descripcion,
          categoria_id: cat.id,
          marca: row.marca,
          calibre_medida: row.calibre_medida || row.calibre,
          longitud: row.longitud,
          unidad_venta: row.unidad_venta,
          precio_unitario: row.precio_unitario || row.precio,
          stock_actual: row.stock_actual || row.stock || 0,
          stock_minimo: row.stock_minimo || 5,
          ubicacion: row.ubicacion || 'Sin asignar',
          estado: row.estado || 'ACTIVO'
        },
        false
      );

      if (!dryRun) {
        productModel.create(validated);
      }
      summary.insertados += 1;
    } catch (err) {
      summary.errores.push({
        fila: lineNum,
        codigo: row.codigo || '(sin codigo)',
        motivo: err.message
      });
    }
  });

  return summary;
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  updateMinimumStock,
  changeProductStatus,
  listLowStockAlerts,
  importCatalogFromCsv
};