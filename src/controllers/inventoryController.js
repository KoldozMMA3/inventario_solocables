const inventoryService = require('../services/inventoryService');
const categoryModel = require('../models/categoryModel');
const productModel = require('../models/productModel');
const movementModel = require('../models/movementModel');
const AppError = require('../utils/appError');

function getDashboard(req, res, next) {
  try {
    const { totals, porCategoria } = productModel.getSummaryStats();
    const { summary: movSummary, recientes } = movementModel.getMovementStats();
    const alertas = inventoryService.listLowStockAlerts();
    return res.json({
      resumen: {
        ...totals,
        ...movSummary
      },
      por_categoria: porCategoria,
      alertas_recientes: alertas.slice(0, 6),
      movimientos_recientes: recientes
    });
  } catch (err) {
    return next(err);
  }
}

function listCategories(req, res, next) {
  try {
    return res.json({ categorias: categoryModel.findAll() });
  } catch (err) {
    return next(err);
  }
}

function createCategory(req, res, next) {
  try {
    const nombre = String((req.body || {}).nombre || '').trim();
    const descripcion = String((req.body || {}).descripcion || '').trim();
    if (!nombre || nombre.length < 3) {
      throw new AppError('El nombre de la categoria debe tener al menos 3 caracteres.', 400);
    }
    if (categoryModel.findByName(nombre)) {
      throw new AppError(`La categoria "${nombre}" ya existe.`, 409);
    }
    const created = categoryModel.create({ nombre, descripcion });
    return res.status(201).json({ categoria: created });
  } catch (err) {
    return next(err);
  }
}

function listProducts(req, res, next) {
  try {
    const productos = inventoryService.listProducts(req.query || {});
    const marcas = productModel.getDistinctBrands();
    return res.json({
      total: productos.length,
      marcas,
      productos
    });
  } catch (err) {
    return next(err);
  }
}

function getProduct(req, res, next) {
  try {
    const producto = inventoryService.getProduct(req.params.id);
    return res.json({ producto });
  } catch (err) {
    return next(err);
  }
}

function createProduct(req, res, next) {
  try {
    const producto = inventoryService.createProduct(req.body || {});
    return res.status(201).json({ producto });
  } catch (err) {
    return next(err);
  }
}

function updateProduct(req, res, next) {
  try {
    const producto = inventoryService.updateProduct(req.params.id, req.body || {});
    return res.json({ producto });
  } catch (err) {
    return next(err);
  }
}

function updateMinimumStock(req, res, next) {
  try {
    const producto = inventoryService.updateMinimumStock(
      req.params.id,
      (req.body || {}).stock_minimo
    );
    return res.json({ producto });
  } catch (err) {
    return next(err);
  }
}

function changeStatus(req, res, next) {
  try {
    const producto = inventoryService.changeProductStatus(
      req.params.id,
      (req.body || {}).estado
    );
    return res.json({ producto });
  } catch (err) {
    return next(err);
  }
}

function listAlerts(req, res, next) {
  try {
    const alertas = inventoryService.listLowStockAlerts();
    return res.json({ total: alertas.length, alertas });
  } catch (err) {
    return next(err);
  }
}

function importCsv(req, res, next) {
  try {
    const { csv_text, dry_run } = req.body || {};
    if (!csv_text || typeof csv_text !== 'string') {
      throw new AppError('Debe enviar el contenido CSV depurado para procesar la carga.', 400);
    }
    const resultado = inventoryService.importCatalogFromCsv(csv_text, {
      dryRun: Boolean(dry_run)
    });
    return res.json({ resultado });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  listCategories,
  createCategory,
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  updateMinimumStock,
  changeStatus,
  listAlerts,
  importCsv
};