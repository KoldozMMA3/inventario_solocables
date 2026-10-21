window.ForzaApi = (function () {
  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMoney(num) {
    return 'S/ ' + Number(num || 0).toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatQty(num) {
    const n = Number(num || 0);
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }

  function formatBytes(bytes) {
    const b = Number(bytes || 0);
    if (b < 1024) return b + ' B';
    return (b / 1024).toFixed(1) + ' KB';
  }

  function getAllowedUnits(baseUnit) {
    if (baseUnit === 'BOBINA') return ['BOBINA', 'METRO'];
    if (baseUnit === 'ROLLO') return ['ROLLO', 'METRO'];
    if (baseUnit === 'METRO') return ['METRO', 'BOBINA', 'ROLLO'];
    return ['UNIDAD'];
  }

  function computePreview(product, tipo, cantidad, unidadOp) {
    if (!product || !Number.isFinite(cantidad) || cantidad <= 0) return null;
    let delta = cantidad;
    let conversionNote = '';
    if (unidadOp !== product.unidad_venta) {
      if ((product.unidad_venta === 'BOBINA' || product.unidad_venta === 'ROLLO') && unidadOp === 'METRO') {
        delta = Math.round((cantidad / product.longitud) * 10000) / 10000;
        conversionNote = ` (${cantidad} m = ${delta} ${product.unidad_venta})`;
      } else if (product.unidad_venta === 'METRO' && (unidadOp === 'BOBINA' || unidadOp === 'ROLLO')) {
        delta = Math.round(cantidad * product.longitud * 10000) / 10000;
        conversionNote = ` (${cantidad} ${unidadOp} = ${delta} m)`;
      }
    }
    const nextStock =
      tipo === 'ENTRADA'
        ? Math.round((product.stock_actual + delta) * 10000) / 10000
        : Math.round((product.stock_actual - delta) * 10000) / 10000;
    return { delta, nextStock, conversionNote };
  }

  async function request(url, options = {}, onUnauthorized = null) {
    const opts = {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    };
    const response = await fetch(url, opts);
    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await response.json() : await response.text();
    if (!response.ok) {
      if (response.status === 401 && url !== '/api/auth/login' && typeof onUnauthorized === 'function') {
        onUnauthorized();
      }
      throw new Error((data && data.error) || 'Error al procesar la solicitud.');
    }
    return data;
  }

  return {
    escapeHtml,
    formatMoney,
    formatQty,
    formatBytes,
    getAllowedUnits,
    computePreview,
    request
  };
})();