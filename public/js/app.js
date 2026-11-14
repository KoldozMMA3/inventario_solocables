(function () {
  const { escapeHtml, formatMoney, formatQty, formatBytes, getAllowedUnits, computePreview, request } = window.ForzaApi;

  const state = {
    user: null,
    currentView: 'dashboard',
    categories: [],
    products: [],
    activeProducts: [],
    reportTab: 'existencias',
    adminTab: 'usuarios'
  };

  const VIEW_META = {
    dashboard: { title: 'Panel General', subtitle: 'Resumen en tiempo real del almacen de Solo Cables Forza' },
    inventario: { title: 'Inventario de Cables', subtitle: 'Consulta, registro de fichas tecnicas (12 campos) y alertas de stock' },
    movimientos: { title: 'Movimientos de Almacen (Kardex)', subtitle: 'Registro atomico de entradas y salidas con historial cronologico inmutable' },
    alertas: { title: 'Alertas de Reposicion', subtitle: 'Cables con existencias iguales o inferiores a su umbral minimo' },
    reportes: { title: 'Reportes Operativos', subtitle: 'Existencias valorizadas, reposicion sugerida e historial exportable' },
    administracion: { title: 'Administracion del Sistema', subtitle: 'Gestion de usuarios, categorias, carga masiva CSV y copias de seguridad' }
  };

  const $ = (id) => document.getElementById(id);

  function showToast(message, type = 'info') {
    const container = $('toast-container');
    const div = document.createElement('div');
    div.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'success' ? ' toast-success' : '');
    div.textContent = message;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3800);
  }

  function showLogin() {
    state.user = null;
    $('app-shell').classList.add('hidden');
    $('login-view').classList.remove('hidden');
    $('login-password').value = '';
  }

  function api(url, options = {}) {
    return request(url, options, showLogin);
  }

  function showApp(user) {
    state.user = user;
    $('login-view').classList.add('hidden');
    $('app-shell').classList.remove('hidden');
    $('sidebar-user-name').textContent = user.nombre_completo;
    $('sidebar-user-role').textContent = user.rol === 'ADMIN' ? 'Administrador' : 'Operador de Almacen';
    const isAdmin = user.rol === 'ADMIN';
    document.querySelectorAll('.admin-only').forEach((el) => el.classList.toggle('hidden', !isAdmin));
    navigateTo('dashboard');
  }

  async function navigateTo(viewName) {
    if ((viewName === 'reportes' || viewName === 'administracion') && state.user.rol !== 'ADMIN') {
      showToast('Acceso restringido solo para perfil Administrador.', 'error');
      return;
    }
    state.currentView = viewName;
    document.querySelectorAll('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === viewName));
    document.querySelectorAll('.view-section').forEach((sec) => sec.classList.toggle('hidden', sec.id !== `view-${viewName}`));
    const meta = VIEW_META[viewName] || VIEW_META.dashboard;
    $('page-title').textContent = meta.title;
    $('page-subtitle').textContent = meta.subtitle;

    try {
      if (viewName === 'dashboard') await loadDashboard();
      if (viewName === 'inventario') await loadInventoryView();
      if (viewName === 'movimientos') await loadMovementsView();
      if (viewName === 'alertas') await loadAlertsView();
      if (viewName === 'reportes') await loadReportView();
      if (viewName === 'administracion') await loadAdminView();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function updateAlertBadges(alertCount) {
    const count = Number(alertCount || 0);
    const navBadge = $('nav-alert-badge');
    const topPill = $('topbar-alert-pill');
    if (count > 0) {
      navBadge.textContent = String(count);
      navBadge.classList.remove('hidden');
      $('topbar-alert-text').textContent = count === 1 ? '1 cable en alerta de stock' : `${count} cables en alerta de stock`;
      topPill.classList.remove('hidden');
    } else {
      navBadge.classList.add('hidden');
      topPill.classList.add('hidden');
    }
  }

  async function loadCategories() {
    const data = await api('/api/categorias');
    state.categories = data.categorias;
    const filterCat = $('inv-filter-category');
    const prevVal = filterCat.value;
    filterCat.innerHTML = '<option value="">Todas las categorias</option>' +
      state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');
    filterCat.value = prevVal;
    $('prod-categoria').innerHTML = state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.nombre)}</option>`).join('');
  }

  async function loadDashboard() {
    const data = await api('/api/dashboard');
    const r = data.resumen;
    $('kpi-activos').textContent = String(r.total_activos || 0);
    $('kpi-inactivos-note').textContent = `${r.total_inactivos || 0} inactivos / baja logica`;
    $('kpi-alertas').textContent = String(r.total_alertas || 0);
    $('kpi-valor').textContent = formatMoney(r.valor_inventario);
    $('kpi-movimientos').textContent = String(r.total_movimientos || 0);
    $('kpi-mov-breakdown').textContent = `${r.total_entradas || 0} entradas / ${r.total_salidas || 0} salidas`;
    updateAlertBadges(r.total_alertas);

    const maxProd = Math.max(1, ...data.por_categoria.map((c) => c.productos));
    $('dashboard-categories').innerHTML = data.por_categoria.map((c) => {
      const pct = Math.round((c.productos / maxProd) * 100);
      const alertTag = c.alertas > 0 ? ` <span class="badge badge-red">${c.alertas} alerta</span>` : '';
      return `<div class="cat-bar-item"><div class="cat-bar-top"><span><strong>${escapeHtml(c.categoria)}</strong>${alertTag}</span><span>${c.productos} cables | ${formatMoney(c.valor)}</span></div><div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div></div>`;
    }).join('');

    $('dashboard-alerts').innerHTML = data.alertas_recientes.length === 0
      ? '<p class="muted-text">Todos los cables activos se encuentran por encima de su stock minimo.</p>'
      : data.alertas_recientes.map((a) => `
          <div class="alert-list-item">
            <div><strong>${escapeHtml(a.codigo)}</strong> - ${escapeHtml(a.descripcion)}
              <span class="cell-sub">Ubicacion: ${escapeHtml(a.ubicacion)} | Actual: <strong>${formatQty(a.stock_actual)} ${escapeHtml(a.unidad_venta)}</strong> (Min: ${formatQty(a.stock_minimo)})</span>
            </div>
            <button class="btn btn-entry btn-xs" data-quick-mov="ENTRADA" data-product-id="${a.id}">+ Entrada</button>
          </div>`).join('');

    $('dashboard-recent-movs').innerHTML = data.movimientos_recientes.length === 0
      ? '<tr><td colspan="8" class="muted-text">Sin movimientos registrados.</td></tr>'
      : data.movimientos_recientes.map((m) => `
          <tr>
            <td>${escapeHtml(m.fecha)}</td>
            <td><span class="badge ${m.tipo === 'ENTRADA' ? 'badge-green' : 'badge-red'}">${escapeHtml(m.tipo)}</span></td>
            <td class="code-cell">${escapeHtml(m.producto_codigo)}</td>
            <td>${escapeHtml(m.producto_descripcion)}</td>
            <td class="num">${formatQty(m.cantidad)} ${escapeHtml(m.unidad_operacion)}</td>
            <td class="num">${formatQty(m.stock_anterior)}</td>
            <td class="num"><strong>${formatQty(m.stock_posterior)}</strong></td>
            <td>${escapeHtml(m.usuario_nombre)}</td>
          </tr>`).join('');
  }

  async function loadInventoryView() {
    await loadCategories();
    await fetchInventoryTable();
  }

  async function fetchInventoryTable() {
    const start = performance.now();
    const params = new URLSearchParams();
    const q = $('inv-search').value.trim();
    const cat = $('inv-filter-category').value;
    const brand = $('inv-filter-brand').value;
    const status = $('inv-filter-status').value;
    if (q) params.set('q', q);
    if (cat) params.set('categoria_id', cat);
    if (brand) params.set('marca', brand);
    if (status) params.set('estado', status);
    if ($('inv-filter-alerts').checked) params.set('solo_alertas', '1');

    const data = await api('/api/productos?' + params.toString());
    const elapsed = Math.max(1, Math.round(performance.now() - start));
    state.products = data.productos;

    const brandSelect = $('inv-filter-brand');
    if (brandSelect.options.length <= 1 && data.marcas) {
      brandSelect.innerHTML = '<option value="">Todas las marcas</option>' +
        data.marcas.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
      brandSelect.value = brand;
    }

    $('inv-count-label').textContent = `Mostrando ${data.total} cables registrados`;
    $('inv-latency-label').textContent = `Consulta resuelta en ${elapsed} ms`;
    const isAdmin = state.user.rol === 'ADMIN';
    const tbody = $('inv-table-body');
    if (data.productos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="10" class="muted-text">No se encontraron cables con los filtros seleccionados.</td></tr>';
      return;
    }

    tbody.innerHTML = data.productos.map((p) => {
      const isLow = p.alerta_stock_bajo === 1;
      const isInactive = p.estado === 'INACTIVO';
      const rowClass = isInactive ? 'row-inactive' : isLow ? 'row-low-stock' : '';
      const statusBadge = isInactive
        ? '<span class="badge badge-gray">INACTIVO</span>'
        : isLow ? '<span class="badge badge-red">STOCK BAJO</span>' : '<span class="badge badge-green">NORMAL</span>';
      const adminBtns = isAdmin
        ? `<button class="btn btn-secondary btn-xs" data-edit-product="${p.id}">Editar</button>
           <button class="btn btn-secondary btn-xs" data-toggle-status="${p.id}" data-next-status="${isInactive ? 'ACTIVO' : 'INACTIVO'}">${isInactive ? 'Activar' : 'Baja'}</button>`
        : '';
      const movBtns = !isInactive
        ? `<button class="btn btn-entry btn-xs" data-quick-mov="ENTRADA" data-product-id="${p.id}">+ Ent.</button>
           <button class="btn btn-exit btn-xs" data-quick-mov="SALIDA" data-product-id="${p.id}">- Sal.</button>`
        : '';
      return `
        <tr class="${rowClass}">
          <td class="code-cell">${escapeHtml(p.codigo)}</td>
          <td><strong>${escapeHtml(p.descripcion)}</strong><span class="cell-sub">Marca: ${escapeHtml(p.marca)}</span></td>
          <td>${escapeHtml(p.tipo_cable)}</td>
          <td>${escapeHtml(p.calibre_medida)}<span class="cell-sub">Long: ${formatQty(p.longitud)} m | ${escapeHtml(p.unidad_venta)}</span></td>
          <td>${escapeHtml(p.ubicacion)}</td>
          <td class="num">${formatMoney(p.precio_unitario)}</td>
          <td class="num"><strong>${formatQty(p.stock_actual)}</strong> <span class="cell-sub">${escapeHtml(p.unidad_venta)}</span></td>
          <td class="num">${formatQty(p.stock_minimo)}</td>
          <td>${statusBadge}</td>
          <td><div class="actions-cell">${movBtns}${adminBtns}</div></td>
        </tr>`;
    }).join('');
  }
  async function loadMovementsView() {
    const prodData = await api('/api/productos?estado=ACTIVO');
    state.activeProducts = prodData.productos;
    $('mov-producto').innerHTML = state.activeProducts
      .map((p) => `<option value="${p.id}">${escapeHtml(p.codigo)} - ${escapeHtml(p.descripcion)} (Stock: ${formatQty(p.stock_actual)} ${escapeHtml(p.unidad_venta)})</option>`)
      .join('');
    syncMovementUnits();
    await fetchKardexTable();
  }

  function syncMovementUnits() {
    const product = state.activeProducts.find((p) => p.id === Number($('mov-producto').value));
    const unitSelect = $('mov-unidad');
    if (!product) { unitSelect.innerHTML = ''; return; }
    unitSelect.innerHTML = getAllowedUnits(product.unidad_venta).map((u) => `<option value="${u}">${u}</option>`).join('');
    updateMovementPreview();
  }

  function updateMovementPreview() {
    const box = $('mov-preview');
    const product = state.activeProducts.find((p) => p.id === Number($('mov-producto').value));
    const prev = computePreview(product, $('mov-tipo').value, Number($('mov-cantidad').value), $('mov-unidad').value);
    if (!prev) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden', 'preview-danger', 'preview-ok');
    if (prev.nextStock < 0) {
      box.classList.add('preview-danger');
      box.textContent = `Operacion bloqueada: stock actual ${formatQty(product.stock_actual)} ${product.unidad_venta}${prev.conversionNote}. El retiro dejaria saldo negativo (${prev.nextStock}).`;
    } else {
      box.classList.add('preview-ok');
      box.textContent = `Vista previa: stock actual ${formatQty(product.stock_actual)} -> nuevo saldo ${formatQty(prev.nextStock)} ${product.unidad_venta}${prev.conversionNote}.`;
    }
  }

  async function fetchKardexTable() {
    const params = new URLSearchParams();
    if ($('kardex-search').value.trim()) params.set('q', $('kardex-search').value.trim());
    if ($('kardex-tipo').value) params.set('tipo', $('kardex-tipo').value);
    if ($('kardex-desde').value) params.set('desde', $('kardex-desde').value);
    if ($('kardex-hasta').value) params.set('hasta', $('kardex-hasta').value);
    const data = await api('/api/movimientos?' + params.toString());
    const tbody = $('kardex-table-body');
    tbody.innerHTML = data.movimientos.length === 0
      ? '<tr><td colspan="9" class="muted-text">No hay movimientos para los criterios indicados.</td></tr>'
      : data.movimientos.map((m) => `
          <tr>
            <td>${escapeHtml(m.fecha)}</td>
            <td><span class="badge ${m.tipo === 'ENTRADA' ? 'badge-green' : 'badge-red'}">${escapeHtml(m.tipo)}</span></td>
            <td><span class="code-cell">${escapeHtml(m.producto_codigo)}</span><span class="cell-sub">${escapeHtml(m.producto_descripcion)}</span></td>
            <td class="num">${formatQty(m.cantidad)} ${escapeHtml(m.unidad_operacion)}</td>
            <td class="num">${formatQty(m.cantidad_aplicada)} ${escapeHtml(m.producto_unidad)}</td>
            <td class="num">${formatQty(m.stock_anterior)}</td>
            <td class="num"><strong>${formatQty(m.stock_posterior)}</strong></td>
            <td>${m.referencia ? `<strong>${escapeHtml(m.referencia)}</strong>` : ''}<span class="cell-sub">${escapeHtml(m.observacion || '-')}</span></td>
            <td>${escapeHtml(m.usuario_nombre)}</td>
          </tr>`).join('');
  }

  async function loadAlertsView() {
    const data = await api('/api/alertas');
    updateAlertBadges(data.total);
    const tbody = $('alerts-table-body');
    tbody.innerHTML = data.alertas.length === 0
      ? '<tr><td colspan="9" class="muted-text">No existen productos con alerta de stock minimo.</td></tr>'
      : data.alertas.map((a) => `
          <tr class="row-low-stock">
            <td class="code-cell">${escapeHtml(a.codigo)}</td>
            <td><strong>${escapeHtml(a.descripcion)}</strong></td>
            <td>${escapeHtml(a.marca)}<span class="cell-sub">${escapeHtml(a.calibre_medida)}</span></td>
            <td>${escapeHtml(a.ubicacion)}</td>
            <td class="num"><strong>${formatQty(a.stock_actual)}</strong> ${escapeHtml(a.unidad_venta)}</td>
            <td class="num">${formatQty(a.stock_minimo)}</td>
            <td class="num">${formatQty(a.deficit)}</td>
            <td class="num"><strong>${formatQty(a.reposicion_sugerida)} ${escapeHtml(a.unidad_venta)}</strong></td>
            <td><button class="btn btn-entry btn-xs" data-quick-mov="ENTRADA" data-product-id="${a.id}">+ Registrar Entrada</button></td>
          </tr>`).join('');
  }

  async function loadReportView() {
    const tab = state.reportTab;
    document.querySelectorAll('[data-report-tab]').forEach((b) => b.classList.toggle('active', b.dataset.reportTab === tab));
    $('report-date-filters').classList.toggle('hidden', tab !== 'movimientos');
    $('print-report-meta').textContent = `Reporte de ${tab.toUpperCase()} | Generado: ${new Date().toLocaleString('es-PE')}`;
    const summaryStrip = $('report-summary-strip');
    const container = $('report-table-container');

    if (tab === 'existencias') {
      const data = await api('/api/reportes/existencias');
      summaryStrip.innerHTML = `
        <div class="kpi-card"><span class="kpi-label">Cables Activos</span><strong class="kpi-value">${data.total_items}</strong></div>
        <div class="kpi-card kpi-alert"><span class="kpi-label">En Alerta Minima</span><strong class="kpi-value">${data.total_criticos}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Valorizacion Total</span><strong class="kpi-value">${formatMoney(data.valor_total_pen)}</strong></div>`;
      container.innerHTML = `<table class="data-table"><thead><tr><th>Codigo</th><th>Descripcion</th><th>Categoria</th><th>Ubicacion</th><th class="num">Stock</th><th class="num">Minimo</th><th class="num">Precio</th><th class="num">Subtotal</th></tr></thead><tbody>` +
        data.items.map((i) => `<tr class="${i.alerta_stock_bajo ? 'row-low-stock' : ''}"><td class="code-cell">${escapeHtml(i.codigo)}</td><td>${escapeHtml(i.descripcion)}</td><td>${escapeHtml(i.tipo_cable)}</td><td>${escapeHtml(i.ubicacion)}</td><td class="num">${formatQty(i.stock_actual)} ${escapeHtml(i.unidad_venta)}</td><td class="num">${formatQty(i.stock_minimo)}</td><td class="num">${formatMoney(i.precio_unitario)}</td><td class="num"><strong>${formatMoney(i.stock_actual * i.precio_unitario)}</strong></td></tr>`).join('') + '</tbody></table>';
    } else if (tab === 'reposicion') {
      const data = await api('/api/reportes/reposicion');
      summaryStrip.innerHTML = `
        <div class="kpi-card kpi-alert"><span class="kpi-label">Cables Criticos</span><strong class="kpi-value">${data.total_criticos}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Inversion Estimada</span><strong class="kpi-value">${formatMoney(data.inversion_estimada_pen)}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Criterio</span><strong class="kpi-value">Stock &le; Min.</strong></div>`;
      container.innerHTML = `<table class="data-table"><thead><tr><th>Codigo</th><th>Descripcion</th><th>Marca</th><th>Ubicacion</th><th class="num">Actual</th><th class="num">Minimo</th><th class="num">Sugerido</th><th class="num">Costo Est.</th></tr></thead><tbody>` +
        (data.items.length === 0 ? '<tr><td colspan="8" class="muted-text">Sin productos pendientes de reposicion.</td></tr>' : data.items.map((i) => `<tr class="row-low-stock"><td class="code-cell">${escapeHtml(i.codigo)}</td><td>${escapeHtml(i.descripcion)}</td><td>${escapeHtml(i.marca)}</td><td>${escapeHtml(i.ubicacion)}</td><td class="num">${formatQty(i.stock_actual)} ${escapeHtml(i.unidad_venta)}</td><td class="num">${formatQty(i.stock_minimo)}</td><td class="num"><strong>${formatQty(i.cantidad_sugerida)}</strong></td><td class="num">${formatMoney(i.costo_reposicion_estimado)}</td></tr>`).join('')) + '</tbody></table>';
    } else {
      const params = new URLSearchParams();
      if ($('rep-desde').value) params.set('desde', $('rep-desde').value);
      if ($('rep-hasta').value) params.set('hasta', $('rep-hasta').value);
      const data = await api('/api/reportes/movimientos?' + params.toString());
      summaryStrip.innerHTML = `
        <div class="kpi-card"><span class="kpi-label">Movimientos en Rango</span><strong class="kpi-value">${data.total_registros}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Entradas</span><strong class="kpi-value">${data.total_entradas}</strong></div>
        <div class="kpi-card"><span class="kpi-label">Salidas</span><strong class="kpi-value">${data.total_salidas}</strong></div>`;
      container.innerHTML = `<table class="data-table"><thead><tr><th>Fecha</th><th>Tipo</th><th>Codigo</th><th>Descripcion</th><th class="num">Cantidad</th><th class="num">Saldo Final</th><th>Referencia</th><th>Usuario</th></tr></thead><tbody>` +
        data.items.map((m) => `<tr><td>${escapeHtml(m.fecha)}</td><td><span class="badge ${m.tipo === 'ENTRADA' ? 'badge-green' : 'badge-red'}">${escapeHtml(m.tipo)}</span></td><td class="code-cell">${escapeHtml(m.producto_codigo)}</td><td>${escapeHtml(m.producto_descripcion)}</td><td class="num">${formatQty(m.cantidad)} ${escapeHtml(m.unidad_operacion)}</td><td class="num">${formatQty(m.stock_posterior)}</td><td>${escapeHtml(m.referencia || '-')}</td><td>${escapeHtml(m.usuario_nombre)}</td></tr>`).join('') + '</tbody></table>';
    }
  }

  async function loadAdminView() {
    const tab = state.adminTab;
    document.querySelectorAll('[data-admin-tab]').forEach((b) => b.classList.toggle('active', b.dataset.adminTab === tab));
    document.querySelectorAll('.admin-subpanel').forEach((p) => p.classList.toggle('hidden', p.id !== `admin-panel-${tab}`));

    if (tab === 'usuarios') {
      const data = await api('/api/usuarios');
      $('admin-users-body').innerHTML = data.usuarios.map((u) => `
        <tr>
          <td class="code-cell">${escapeHtml(u.username)}</td>
          <td>${escapeHtml(u.nombre_completo)}</td>
          <td><span class="badge ${u.rol === 'ADMIN' ? 'badge-navy' : 'badge-gray'}">${escapeHtml(u.rol)}</span></td>
          <td><span class="badge ${u.activo ? 'badge-green' : 'badge-red'}">${u.activo ? 'ACTIVO' : 'INACTIVO'}</span></td>
          <td>${escapeHtml(u.ultimo_acceso || 'Sin acceso')}</td>
          <td>${u.id === state.user.id ? '<span class="muted-text">Sesion actual</span>' : `<button class="btn btn-secondary btn-xs" data-toggle-user="${u.id}" data-user-active="${u.activo ? '0' : '1'}">${u.activo ? 'Desactivar' : 'Activar'}</button>`}</td>
        </tr>`).join('');
    } else if (tab === 'categorias') {
      await loadCategories();
      $('admin-categories-body').innerHTML = state.categories.map((c) => `<tr><td><strong>${escapeHtml(c.nombre)}</strong></td><td>${escapeHtml(c.descripcion || '-')}</td><td class="num">${c.total_productos}</td></tr>`).join('');
    } else if (tab === 'respaldos') {
      const data = await api('/api/respaldos');
      $('admin-backups-body').innerHTML = data.respaldos.length === 0
        ? '<tr><td colspan="7" class="muted-text">Aun no hay copias de seguridad registradas.</td></tr>'
        : data.respaldos.map((r) => `
            <tr>
              <td class="code-cell">${escapeHtml(r.nombre_archivo)}</td>
              <td><span class="badge ${r.tipo === 'AUTOMATICO' ? 'badge-navy' : 'badge-gray'}">${escapeHtml(r.tipo)}</span></td>
              <td class="num">${formatBytes(r.tamano_bytes)}</td>
              <td><span class="badge ${r.estado === 'EXITOSO' ? 'badge-green' : 'badge-red'}">${escapeHtml(r.estado)}</span></td>
              <td>${escapeHtml(r.creado_en)}</td>
              <td>${escapeHtml(r.observacion || '-')}</td>
              <td>${r.disponible_disco ? `<a class="btn btn-secondary btn-xs" href="/api/respaldos/${r.id}/descargar">Descargar .db</a>` : '<span class="muted-text">No disponible</span>'}</td>
            </tr>`).join('');
    }
  }

  const openModal = (id) => $(id).classList.remove('hidden');
  const closeModal = (id) => $(id).classList.add('hidden');

  async function openProductModal(productId = null) {
    await loadCategories();
    $('prod-form-error').classList.add('hidden');
    $('product-form').reset();
    if (!productId) {
      $('modal-product-title').textContent = 'Registrar Nuevo Cable (12 Datos Tecnicos)';
      $('prod-id').value = '';
      $('prod-stock').disabled = false;
      $('prod-estado').value = 'ACTIVO';
      openModal('modal-product');
      return;
    }
    const { producto: p } = await api(`/api/productos/${productId}`);
    $('modal-product-title').textContent = `Editar Ficha: ${p.codigo}`;
    $('prod-id').value = p.id;
    $('prod-codigo').value = p.codigo;
    $('prod-descripcion').value = p.descripcion;
    $('prod-categoria').value = p.categoria_id;
    $('prod-marca').value = p.marca;
    $('prod-calibre').value = p.calibre_medida;
    $('prod-longitud').value = p.longitud;
    $('prod-unidad').value = p.unidad_venta;
    $('prod-precio').value = p.precio_unitario;
    $('prod-stock').value = p.stock_actual;
    $('prod-stock').disabled = true;
    $('prod-minimo').value = p.stock_minimo;
    $('prod-ubicacion').value = p.ubicacion;
    $('prod-estado').value = p.estado;
    openModal('modal-product');
  }

  let quickMovProduct = null;

  async function openQuickMovementModal(productId, tipo) {
    const { producto } = await api(`/api/productos/${productId}`);
    quickMovProduct = producto;
    $('qmov-error').classList.add('hidden');
    $('qmov-preview').classList.add('hidden');
    $('qmov-form').reset();
    $('qmov-producto-id').value = producto.id;
    $('qmov-tipo').value = tipo;
    $('modal-qmov-title').textContent = tipo === 'ENTRADA' ? `Registrar ENTRADA - ${producto.codigo}` : `Registrar SALIDA - ${producto.codigo}`;
    $('qmov-summary').innerHTML = `<strong>${escapeHtml(producto.descripcion)}</strong><br/>Stock actual: <strong>${formatQty(producto.stock_actual)} ${escapeHtml(producto.unidad_venta)}</strong> | Minimo: ${formatQty(producto.stock_minimo)} | Ubicacion: ${escapeHtml(producto.ubicacion)}`;
    $('qmov-unidad').innerHTML = getAllowedUnits(producto.unidad_venta).map((u) => `<option value="${u}">${u}</option>`).join('');
    openModal('modal-quick-mov');
    $('qmov-cantidad').focus();
  }

  function updateQuickMovPreview() {
    const box = $('qmov-preview');
    const prev = computePreview(quickMovProduct, $('qmov-tipo').value, Number($('qmov-cantidad').value), $('qmov-unidad').value);
    if (!prev) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden', 'preview-danger', 'preview-ok');
    if (prev.nextStock < 0) {
      box.classList.add('preview-danger');
      box.textContent = `Saldo insuficiente: el retiro dejaria stock negativo (${prev.nextStock}).`;
    } else {
      box.classList.add('preview-ok');
      box.textContent = `Nuevo stock estimado: ${formatQty(prev.nextStock)} ${quickMovProduct.unidad_venta}${prev.conversionNote}.`;
    }
  }

  function bindEvents() {
    $('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('login-error').classList.add('hidden');
      try {
        const data = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username: $('login-username').value.trim(), password: $('login-password').value })
        });
        showApp(data.usuario);
      } catch (err) {
        $('login-error').textContent = err.message;
        $('login-error').classList.remove('hidden');
      }
    });

    $('btn-logout').addEventListener('click', async () => {
      try { await api('/api/auth/logout', { method: 'POST' }); } finally { showLogin(); }
    });

    document.querySelectorAll('.nav-item').forEach((btn) => btn.addEventListener('click', () => navigateTo(btn.dataset.view)));

    document.addEventListener('click', async (e) => {
      const jump = e.target.closest('[data-view-jump]');
      if (jump) { navigateTo(jump.dataset.viewJump); return; }
      if (e.target.closest('#kpi-card-alertas')) { navigateTo('alertas'); return; }
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) { closeModal(closeBtn.dataset.closeModal); return; }
      const qm = e.target.closest('[data-quick-mov]');
      if (qm) { await openQuickMovementModal(qm.dataset.productId, qm.dataset.quickMov); return; }
      const ed = e.target.closest('[data-edit-product]');
      if (ed) { await openProductModal(ed.dataset.editProduct); return; }
      const st = e.target.closest('[data-toggle-status]');
      if (st) {
        try {
          await api(`/api/productos/${st.dataset.toggleStatus}/estado`, { method: 'PATCH', body: JSON.stringify({ estado: st.dataset.nextStatus }) });
          showToast(`Estado actualizado a ${st.dataset.nextStatus}.`, 'success');
          await fetchInventoryTable();
        } catch (err) { showToast(err.message, 'error'); }
        return;
      }
      const us = e.target.closest('[data-toggle-user]');
      if (us) {
        try {
          await api(`/api/usuarios/${us.dataset.toggleUser}`, { method: 'PATCH', body: JSON.stringify({ activo: us.dataset.userActive === '1' }) });
          showToast('Estado de usuario actualizado.', 'success');
          await loadAdminView();
        } catch (err) { showToast(err.message, 'error'); }
      }
    });

    $('btn-quick-movement').addEventListener('click', () => navigateTo('movimientos'));
    $('btn-new-product').addEventListener('click', () => openProductModal(null));

    let timer = null;
    $('inv-search').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(fetchInventoryTable, 120); });
    ['inv-filter-category', 'inv-filter-brand', 'inv-filter-status', 'inv-filter-alerts'].forEach((id) => $(id).addEventListener('change', fetchInventoryTable));

    $('product-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('prod-form-error').classList.add('hidden');
      const id = $('prod-id').value;
      const payload = {
        codigo: $('prod-codigo').value.trim(),
        descripcion: $('prod-descripcion').value.trim(),
        categoria_id: Number($('prod-categoria').value),
        marca: $('prod-marca').value.trim(),
        calibre_medida: $('prod-calibre').value.trim(),
        longitud: Number($('prod-longitud').value),
        unidad_venta: $('prod-unidad').value,
        precio_unitario: Number($('prod-precio').value),
        stock_actual: Number($('prod-stock').value),
        stock_minimo: Number($('prod-minimo').value),
        ubicacion: $('prod-ubicacion').value.trim(),
        estado: $('prod-estado').value
      };
      try {
        if (id) {
          await api(`/api/productos/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
          showToast('Ficha tecnica actualizada correctamente.', 'success');
        } else {
          await api('/api/productos', { method: 'POST', body: JSON.stringify(payload) });
          showToast('Nuevo cable registrado en el inventario.', 'success');
        }
        closeModal('modal-product');
        await fetchInventoryTable();
      } catch (err) {
        $('prod-form-error').textContent = err.message;
        $('prod-form-error').classList.remove('hidden');
      }
    });

    $('qmov-cantidad').addEventListener('input', updateQuickMovPreview);
    $('qmov-unidad').addEventListener('change', updateQuickMovPreview);
    $('qmov-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('qmov-error').classList.add('hidden');
      try {
        await api('/api/movimientos', {
          method: 'POST',
          body: JSON.stringify({
            producto_id: Number($('qmov-producto-id').value),
            tipo: $('qmov-tipo').value,
            cantidad: Number($('qmov-cantidad').value),
            unidad_operacion: $('qmov-unidad').value,
            referencia: $('qmov-referencia').value.trim(),
            observacion: $('qmov-observacion').value.trim()
          })
        });
        closeModal('modal-quick-mov');
        showToast('Movimiento registrado y stock actualizado.', 'success');
        await navigateTo(state.currentView);
      } catch (err) {
        $('qmov-error').textContent = err.message;
        $('qmov-error').classList.remove('hidden');
      }
    });

    $('mov-producto').addEventListener('change', syncMovementUnits);
    $('mov-tipo').addEventListener('change', updateMovementPreview);
    $('mov-cantidad').addEventListener('input', updateMovementPreview);
    $('mov-unidad').addEventListener('change', updateMovementPreview);
    $('mov-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('mov-form-error').classList.add('hidden');
      try {
        const res = await api('/api/movimientos', {
          method: 'POST',
          body: JSON.stringify({
            producto_id: Number($('mov-producto').value),
            tipo: $('mov-tipo').value,
            cantidad: Number($('mov-cantidad').value),
            unidad_operacion: $('mov-unidad').value,
            referencia: $('mov-referencia').value.trim(),
            observacion: $('mov-observacion').value.trim()
          })
        });
        $('mov-cantidad').value = '';
        $('mov-referencia').value = '';
        $('mov-observacion').value = '';
        $('mov-preview').classList.add('hidden');
        showToast(`${res.movimiento.tipo} registrada. Nuevo saldo: ${formatQty(res.producto.stock_actual)} ${res.producto.unidad_venta}.`, 'success');
        await loadMovementsView();
      } catch (err) {
        $('mov-form-error').textContent = err.message;
        $('mov-form-error').classList.remove('hidden');
      }
    });

    $('btn-kardex-filter').addEventListener('click', fetchKardexTable);
    document.querySelectorAll('[data-report-tab]').forEach((b) => b.addEventListener('click', () => { state.reportTab = b.dataset.reportTab; loadReportView(); }));
    $('btn-rep-apply').addEventListener('click', loadReportView);
    $('btn-print-report').addEventListener('click', () => window.print());
    $('btn-export-csv').addEventListener('click', () => {
      const params = new URLSearchParams();
      if (state.reportTab === 'movimientos') {
        if ($('rep-desde').value) params.set('desde', $('rep-desde').value);
        if ($('rep-hasta').value) params.set('hasta', $('rep-hasta').value);
      }
      const qs = params.toString();
      window.location.href = `/api/reportes/exportar/${state.reportTab}${qs ? '?' + qs : ''}`;
    });

    document.querySelectorAll('[data-admin-tab]').forEach((b) => b.addEventListener('click', () => { state.adminTab = b.dataset.adminTab; loadAdminView(); }));

    $('user-create-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await api('/api/usuarios', {
          method: 'POST',
          body: JSON.stringify({
            username: $('new-user-username').value.trim(),
            nombre_completo: $('new-user-name').value.trim(),
            rol: $('new-user-role').value,
            password: $('new-user-password').value
          })
        });
        e.target.reset();
        showToast('Cuenta creada correctamente.', 'success');
        await loadAdminView();
      } catch (err) { showToast(err.message, 'error'); }
    });

    $('category-create-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await api('/api/categorias', {
          method: 'POST',
          body: JSON.stringify({ nombre: $('new-cat-name').value.trim(), descripcion: $('new-cat-desc').value.trim() })
        });
        e.target.reset();
        showToast('Categoria registrada.', 'success');
        await loadAdminView();
      } catch (err) { showToast(err.message, 'error'); }
    });

    $('csv-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { $('csv-textarea').value = String(reader.result || ''); };
      reader.readAsText(file, 'utf-8');
    });

    async function runCsvImport(dryRun) {
      const box = $('csv-result-box');
      box.classList.add('hidden');
      try {
        const { resultado } = await api('/api/importar/catalogo', {
          method: 'POST',
          body: JSON.stringify({ csv_text: $('csv-textarea').value.trim(), dry_run: dryRun })
        });
        box.classList.remove('hidden', 'alert-error', 'alert-success');
        box.classList.add(resultado.errores.length > 0 ? 'alert-error' : 'alert-success');
        const errDetail = resultado.errores.length > 0 ? ' | Errores: ' + resultado.errores.map((er) => `Fila ${er.fila} (${er.motivo})`).join('; ') : '';
        box.textContent = `${dryRun ? '[SIMULACRO] ' : ''}Filas leidas: ${resultado.total_filas} | Nuevos: ${resultado.insertados} | Duplicados omitidos: ${resultado.omitidos_duplicados}${errDetail}`;
      } catch (err) {
        box.classList.remove('hidden', 'alert-success');
        box.classList.add('alert-error');
        box.textContent = err.message;
      }
    }

    $('btn-csv-dryrun').addEventListener('click', () => runCsvImport(true));
    $('btn-csv-import').addEventListener('click', () => runCsvImport(false));

    $('btn-run-backup').addEventListener('click', async () => {
      try {
        const { respaldo } = await api('/api/respaldos', {
          method: 'POST',
          body: JSON.stringify({ observacion: 'Respaldo manual generado desde panel administrativo' })
        });
        showToast(`Respaldo generado: ${respaldo.nombre_archivo}`, 'success');
        await loadAdminView();
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  async function bootstrap() {
    bindEvents();
    try {
      const data = await api('/api/auth/me');
      showApp(data.usuario);
    } catch (_) {
      showLogin();
    }
  }

  bootstrap();
})();