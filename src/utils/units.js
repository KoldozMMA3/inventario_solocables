const VALID_UNITS = ['METRO', 'BOBINA', 'ROLLO', 'UNIDAD'];

function roundQuantity(value) {
  return Math.round((Number(value) + Number.EPSILON) * 10000) / 10000;
}

/**
 * Estandariza la cantidad de entrada o salida respecto a la unidad base del producto.
 * Regla definida tras retrospectiva del Sprint 2 (HU-06) para evitar inconsistencias
 * al retirar metros sueltos frente a bobinas o rollos completos.
 */
function convertToBaseUnit(cantidad, unidadOperacion, producto) {
  const qty = Number(cantidad);
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new Error('La cantidad debe ser un numero mayor a cero.');
  }

  const opUnit = String(unidadOperacion || producto.unidad_venta).toUpperCase().trim();
  const baseUnit = String(producto.unidad_venta).toUpperCase().trim();

  if (!VALID_UNITS.includes(opUnit)) {
    throw new Error(`Unidad de operacion no valida: ${opUnit}.`);
  }

  if (opUnit === baseUnit) {
    return {
      unidadOperacion: opUnit,
      cantidadAplicada: roundQuantity(qty),
      notaConversion: null
    };
  }

  const longitudBase = Number(producto.longitud);
  if (!Number.isFinite(longitudBase) || longitudBase <= 0) {
    throw new Error('El producto no tiene una longitud valida para conversion de unidades.');
  }

  // Producto controlado por BOBINA o ROLLO, pero se retiran/ingresan METROS sueltos
  if ((baseUnit === 'BOBINA' || baseUnit === 'ROLLO') && opUnit === 'METRO') {
    const applied = roundQuantity(qty / longitudBase);
    return {
      unidadOperacion: opUnit,
      cantidadAplicada: applied,
      notaConversion: `${qty} m equivalen a ${applied} ${baseUnit} (presentacion de ${longitudBase} m)`
    };
  }

  // Producto controlado por METRO, pero se ingresa/retira por BOBINA o ROLLO completo
  if (baseUnit === 'METRO' && (opUnit === 'BOBINA' || opUnit === 'ROLLO')) {
    const applied = roundQuantity(qty * longitudBase);
    return {
      unidadOperacion: opUnit,
      cantidadAplicada: applied,
      notaConversion: `${qty} ${opUnit} equivalen a ${applied} m (presentacion de ${longitudBase} m)`
    };
  }

  throw new Error(
    `No se puede operar en ${opUnit} sobre un producto cuya unidad base es ${baseUnit}.`
  );
}

function getAllowedOperationUnits(baseUnit) {
  const unit = String(baseUnit || '').toUpperCase();
  if (unit === 'BOBINA') return ['BOBINA', 'METRO'];
  if (unit === 'ROLLO') return ['ROLLO', 'METRO'];
  if (unit === 'METRO') return ['METRO', 'BOBINA', 'ROLLO'];
  return ['UNIDAD'];
}

module.exports = {
  VALID_UNITS,
  roundQuantity,
  convertToBaseUnit,
  getAllowedOperationUnits
};