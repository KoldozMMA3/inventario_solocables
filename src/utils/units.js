const VALID_UNITS = ['METRO', 'BOBINA', 'ROLLO', 'UNIDAD'];
function roundQuantity(v) { return Math.round((Number(v) + Number.EPSILON) * 10000) / 10000; }
function convertToBaseUnit(cantidad, unidadOperacion, producto) {
  const qty = Number(cantidad);
  if (!Number.isFinite(qty) || qty <= 0) throw new Error('La cantidad debe ser un numero mayor a cero.');
  return { unidadOperacion: String(unidadOperacion || producto.unidad_venta).toUpperCase().trim(), cantidadAplicada: roundQuantity(qty), notaConversion: null };
}
function getAllowedOperationUnits(baseUnit) { return [String(baseUnit || 'UNIDAD').toUpperCase()]; }
module.exports = { VALID_UNITS, roundQuantity, convertToBaseUnit, getAllowedOperationUnits };