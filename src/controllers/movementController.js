const movementService = require('../services/movementService');

function listMovements(req, res, next) {
  try {
    const movimientos = movementService.listMovements(req.query || {});
    return res.json({ total: movimientos.length, movimientos });
  } catch (err) {
    return next(err);
  }
}

function createMovement(req, res, next) {
  try {
    const result = movementService.registerMovement(req.body || {}, req.user.id);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
}

function stockReport(req, res, next) {
  try {
    return res.json(movementService.getStockReport(req.query || {}));
  } catch (err) {
    return next(err);
  }
}

function restockReport(req, res, next) {
  try {
    return res.json(movementService.getRestockReport());
  } catch (err) {
    return next(err);
  }
}

function movementsReport(req, res, next) {
  try {
    return res.json(movementService.getMovementsReport(req.query || {}));
  } catch (err) {
    return next(err);
  }
}

function exportCsv(req, res, next) {
  try {
    const { filename, csv } = movementService.exportReportCsv(req.params.tipo, req.query || {});
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listMovements,
  createMovement,
  stockReport,
  restockReport,
  movementsReport,
  exportCsv
};