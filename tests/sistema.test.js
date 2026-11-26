const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { initDatabase, closeDatabase } = require('../src/db/connection');
const { seedDatabase } = require('../src/db/seed');
const { createApp } = require('../src/app');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'forza-qa-'));
const testDbPath = path.join(tempDir, 'inventario_qa.db');

let server;
let baseUrl;
let adminToken;
let operatorToken;

async function apiFetch(endpoint, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  return { status: res.status, data, headers: res.headers };
}

test.before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.BACKUP_DIR = path.join(tempDir, 'backups');
  initDatabase(testDbPath);
  seedDatabase({ customDbPath: testDbPath, quiet: true, createInitialBackup: false });

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });

  const adminLogin = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: { username: 'achacon', password: 'Forza2026!' }
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.data.token;

  const opLogin = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: { username: 'operador', password: 'Almacen2026' }
  });
  assert.equal(opLogin.status, 200);
  operatorToken = opLogin.data.token;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDatabase();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('CP-01 (RNF01/HU-08): Bloqueo de acceso no autenticado y rechazo de credenciales invalidas', async () => {
  const unauth = await apiFetch('/api/productos');
  assert.equal(unauth.status, 401);

  const badLogin = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: { username: 'achacon', password: 'ClaveIncorrecta99' }
  });
  assert.equal(badLogin.status, 401);
});

test('CP-02 (RNF01/R06): Control de roles impide acceso de Operador a rutas administrativas', async () => {
  const repOp = await apiFetch('/api/reportes/existencias', { token: operatorToken });
  assert.equal(repOp.status, 403);

  const usersOp = await apiFetch('/api/usuarios', { token: operatorToken });
  assert.equal(usersOp.status, 403);

  const backupOp = await apiFetch('/api/respaldos', { method: 'POST', token: operatorToken });
  assert.equal(backupOp.status, 403);

  const repAdmin = await apiFetch('/api/reportes/existencias', { token: adminToken });
  assert.equal(repAdmin.status, 200);
});

test('CP-03 (RF01/HU-01/SCC-001): Registro de ficha con 12 campos tecnicos y bloqueo de codigo duplicado', async () => {
  const cats = await apiFetch('/api/categorias', { token: adminToken });
  const catId = cats.data.categorias[0].id;

  const created = await apiFetch('/api/productos', {
    method: 'POST',
    token: operatorToken,
    body: {
      codigo: 'SCF-QA-901',
      descripcion: 'Cable de acelerador prueba QA Toyota 2KD',
      categoria_id: catId,
      marca: 'Toyota',
      calibre_medida: '2.0 mm acero inox',
      longitud: 1.9,
      unidad_venta: 'UNIDAD',
      precio_unitario: 60.5,
      stock_actual: 10,
      stock_minimo: 4,
      ubicacion: 'Pasillo A - Estante 05 - N1',
      estado: 'ACTIVO'
    }
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.producto.ubicacion, 'Pasillo A - Estante 05 - N1');

  const duplicate = await apiFetch('/api/productos', {
    method: 'POST',
    token: operatorToken,
    body: {
      codigo: 'SCF-QA-901',
      descripcion: 'Duplicado',
      categoria_id: catId,
      marca: 'Toyota',
      calibre_medida: '2.0 mm',
      longitud: 1.9,
      unidad_venta: 'UNIDAD',
      precio_unitario: 60.5,
      stock_actual: 5,
      stock_minimo: 2,
      ubicacion: 'Pasillo A',
      estado: 'ACTIVO'
    }
  });
  assert.equal(duplicate.status, 409);

  const missingField = await apiFetch('/api/productos', {
    method: 'POST',
    token: operatorToken,
    body: { codigo: 'SCF-QA-902', descripcion: 'Incompleto' }
  });
  assert.equal(missingField.status, 400);
});

test('CP-04 (RF04/RF05/HU-02/HU-03): Consulta de stock y filtrado multicriterio', async () => {
  const byBrand = await apiFetch('/api/productos?marca=CAT&estado=ACTIVO', { token: operatorToken });
  assert.equal(byBrand.status, 200);
  assert.ok(byBrand.data.total >= 2);
  assert.ok(byBrand.data.productos.every((p) => p.marca === 'CAT'));

  const byLocation = await apiFetch('/api/productos?q=Zona%20Bobinas', { token: operatorToken });
  assert.equal(byLocation.status, 200);
  assert.ok(byLocation.data.total >= 4);
});

test('CP-05 (RF02/HU-05/HU-06): Entradas, salidas atomicas y bloqueo estricto de saldos negativos', async () => {
  const list = await apiFetch('/api/productos?q=SCF-QA-901', { token: operatorToken });
  const prod = list.data.productos[0];
  assert.equal(prod.stock_actual, 10);

  const entrada = await apiFetch('/api/movimientos', {
    method: 'POST',
    token: operatorToken,
    body: {
      producto_id: prod.id,
      tipo: 'ENTRADA',
      cantidad: 5,
      unidad_operacion: 'UNIDAD',
      referencia: 'OC-QA-01',
      observacion: 'Ingreso de prueba QA'
    }
  });
  assert.equal(entrada.status, 201);
  assert.equal(entrada.data.producto.stock_actual, 15);

  const salidaOk = await apiFetch('/api/movimientos', {
    method: 'POST',
    token: operatorToken,
    body: {
      producto_id: prod.id,
      tipo: 'SALIDA',
      cantidad: 12,
      unidad_operacion: 'UNIDAD',
      referencia: 'VM-QA-01',
      observacion: 'Despacho que activa alerta minima'
    }
  });
  assert.equal(salidaOk.status, 201);
  assert.equal(salidaOk.data.producto.stock_actual, 3);
  assert.equal(salidaOk.data.producto.alerta_stock_bajo, 1);

  const salidaBloqueada = await apiFetch('/api/movimientos', {
    method: 'POST',
    token: operatorToken,
    body: {
      producto_id: prod.id,
      tipo: 'SALIDA',
      cantidad: 4,
      unidad_operacion: 'UNIDAD',
      observacion: 'Intento de saldo negativo'
    }
  });
  assert.equal(salidaBloqueada.status, 400);
  assert.match(salidaBloqueada.data.error, /Stock insuficiente/i);

  const verify = await apiFetch(`/api/productos/${prod.id}`, { token: operatorToken });
  assert.equal(verify.data.producto.stock_actual, 3);
});

test('CP-06 (HU-06 Retrospectiva): Conversion estandarizada de metros sueltos frente a bobina completa', async () => {
  const list = await apiFetch('/api/productos?q=SCF-ELC-003', { token: operatorToken });
  const bobina = list.data.productos[0];
  const initialStock = bobina.stock_actual;

  // Retirar 25 metros sueltos de una bobina de 100 m debe descontar exactamente 0.25 bobinas
  const mov = await apiFetch('/api/movimientos', {
    method: 'POST',
    token: operatorToken,
    body: {
      producto_id: bobina.id,
      tipo: 'SALIDA',
      cantidad: 25,
      unidad_operacion: 'METRO',
      referencia: 'VM-QA-BOBINA',
      observacion: 'Corte de metros sueltos desde bobina'
    }
  });
  assert.equal(mov.status, 201);
  assert.equal(mov.data.movimiento.cantidad_aplicada, 0.25);
  assert.equal(mov.data.producto.stock_actual, Math.round((initialStock - 0.25) * 10000) / 10000);

  // Intentar retirar 5000 metros debe bloquearse
  const excess = await apiFetch('/api/movimientos', {
    method: 'POST',
    token: operatorToken,
    body: {
      producto_id: bobina.id,
      tipo: 'SALIDA',
      cantidad: 5000,
      unidad_operacion: 'METRO'
    }
  });
  assert.equal(excess.status, 400);
});

test('CP-07 (RF03/RF06/RF07/HU-04/HU-07/HU-09): Alertas, edicion, baja logica e integridad del Kardex', async () => {
  const alerts = await apiFetch('/api/alertas', { token: operatorToken });
  assert.equal(alerts.status, 200);
  const qaAlert = alerts.data.alertas.find((a) => a.codigo === 'SCF-QA-901');
  assert.ok(qaAlert, 'El cable SCF-QA-901 debe aparecer en alertas tras bajar de stock minimo');

  const baja = await apiFetch(`/api/productos/${qaAlert.id}/estado`, {
    method: 'PATCH',
    token: adminToken,
    body: { estado: 'INACTIVO' }
  });
  assert.equal(baja.status, 200);
  assert.equal(baja.data.producto.estado, 'INACTIVO');

  // El historial Kardex previo debe permanecer intacto tras baja logica
  const kardex = await apiFetch(`/api/movimientos?producto_id=${qaAlert.id}`, { token: adminToken });
  assert.equal(kardex.status, 200);
  assert.equal(kardex.data.total, 2);

  // No debe permitir nuevos movimientos en producto INACTIVO
  const blocked = await apiFetch('/api/movimientos', {
    method: 'POST',
    token: adminToken,
    body: { producto_id: qaAlert.id, tipo: 'ENTRADA', cantidad: 1, unidad_operacion: 'UNIDAD' }
  });
  assert.equal(blocked.status, 400);
});

test('CP-08 (RF08/RNF04/HU-10/HU-13): Reportes exportables CSV, carga depurada y respaldos DB', async () => {
  const csvExp = await apiFetch('/api/reportes/exportar/existencias', { token: adminToken });
  assert.equal(csvExp.status, 200);
  assert.ok(csvExp.data.includes('SCF-ACE-001'));

  const repRepos = await apiFetch('/api/reportes/reposicion', { token: adminToken });
  assert.equal(repRepos.status, 200);
  assert.ok(repRepos.data.total_criticos >= 1);

  const sampleCsv = [
    'codigo,descripcion,categoria,marca,calibre_medida,longitud,unidad_venta,precio_unitario,stock_actual,stock_minimo,ubicacion,estado',
    'SCF-IMP-001,Cable freno importado CSV prueba,Cable de Freno de Mano,Toyota,3.0 mm,2.0,UNIDAD,70.00,12,4,Pasillo B - Estante 05,ACTIVO'
  ].join('\n');

  const dry = await apiFetch('/api/importar/catalogo', {
    method: 'POST',
    token: adminToken,
    body: { csv_text: sampleCsv, dry_run: true }
  });
  assert.equal(dry.status, 200);
  assert.equal(dry.data.resultado.insertados, 1);

  const imp = await apiFetch('/api/importar/catalogo', {
    method: 'POST',
    token: adminToken,
    body: { csv_text: sampleCsv, dry_run: false }
  });
  assert.equal(imp.status, 200);
  assert.equal(imp.data.resultado.insertados, 1);

  const backup = await apiFetch('/api/respaldos', {
    method: 'POST',
    token: adminToken,
    body: { observacion: 'Prueba automatizada QA' }
  });
  assert.equal(backup.status, 201);
  assert.equal(backup.data.respaldo.estado, 'EXITOSO');
  assert.ok(backup.data.respaldo.tamano_bytes > 0);
});

test('CP-09 (RNF03/HU-12): Rendimiento de busquedas y consultas por debajo de 2 segundos', async () => {
  const start = performance.now();
  for (let i = 0; i < 20; i += 1) {
    const res = await apiFetch('/api/productos?q=Toyota&estado=ACTIVO', { token: operatorToken });
    assert.equal(res.status, 200);
  }
  const avgMs = (performance.now() - start) / 20;
  console.log(`[QA RENDIMIENTO] Tiempo promedio por consulta filtrada (20 iteraciones): ${avgMs.toFixed(2)} ms`);
  assert.ok(avgMs < 2000, `Latencia promedio ${avgMs} ms supero limite de 2000 ms`);
});