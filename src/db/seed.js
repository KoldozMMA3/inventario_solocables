const fs = require('fs');
const path = require('path');
const { initDatabase, getDb } = require('./connection');
const userModel = require('../models/userModel');
const categoryModel = require('../models/categoryModel');
const productModel = require('../models/productModel');
const inventoryService = require('../services/inventoryService');
const movementService = require('../services/movementService');
const backupService = require('../services/backupService');
const { hashPassword } = require('../utils/security');

const DEFAULT_CATEGORIES = [
  { nombre: 'Cable de Acelerador', descripcion: 'Cables de control de aceleracion para vehiculos y maquinaria' },
  { nombre: 'Cable de Embrague', descripcion: 'Cables reforzados para sistema de embrague mecanico' },
  { nombre: 'Cable de Freno de Mano', descripcion: 'Cables de freno de estacionamiento delanteros y posteriores' },
  { nombre: 'Cable Selector de Cambios', descripcion: 'Cables de transmision y palanca selectora de marchas' },
  { nombre: 'Cable de Velocimetro', descripcion: 'Cables flexibles con alma cuadrada para tablero' },
  { nombre: 'Cable de Capo y Maletera', descripcion: 'Cables de apertura interior de capo y compartimientos' },
  { nombre: 'Cable Electrico Automotriz', descripcion: 'Conductores de cobre automotriz por metro y bobina' },
  { nombre: 'Piola y Funda por Metraje', descripcion: 'Insumos de fabricacion de cables en acero y teflon' }
];

const HISTORICAL_MOVEMENTS = [
  { fecha: '2026-12-04 09:15:00', codigo: 'SCF-ACE-001', tipo: 'ENTRADA', cantidad: 10, unidad: 'UNIDAD', ref: 'OC-2026-041', obs: 'Reposicion semanal proveedor Lima', user: 'achacon' },
  { fecha: '2026-12-04 11:30:00', codigo: 'SCF-ACE-002', tipo: 'SALIDA', cantidad: 3, unidad: 'UNIDAD', ref: 'VM-1041', obs: 'Despacho mostrador taller Arequipa', user: 'operador' },
  { fecha: '2026-12-05 10:05:00', codigo: 'SCF-ELC-001', tipo: 'ENTRADA', cantidad: 1, unidad: 'BOBINA', ref: 'OC-2026-042', obs: 'Ingreso bobina cable 14 AWG rojo', user: 'operador' },
  { fecha: '2026-12-05 15:40:00', codigo: 'SCF-ELC-001', tipo: 'SALIDA', cantidad: 35, unidad: 'METRO', ref: 'VM-1048', obs: 'Corte electrico automotriz por metraje', user: 'operador' },
  { fecha: '2026-12-06 09:50:00', codigo: 'SCF-PIO-003', tipo: 'SALIDA', cantidad: 50, unidad: 'METRO', ref: 'FAB-088', obs: 'Consumo taller fabricacion cables a medida', user: 'operador' },
  { fecha: '2026-12-06 16:20:00', codigo: 'SCF-EMB-003', tipo: 'SALIDA', cantidad: 2, unidad: 'UNIDAD', ref: 'VM-1054', obs: 'Venta directa cliente frecuente', user: 'operador' },
  { fecha: '2026-12-07 10:15:00', codigo: 'SCF-FRN-001', tipo: 'ENTRADA', cantidad: 6, unidad: 'UNIDAD', ref: 'OC-2026-044', obs: 'Ingreso lote Toyota Hilux Vigo', user: 'achacon' },
  { fecha: '2026-12-07 14:10:00', codigo: 'SCF-FRN-003', tipo: 'SALIDA', cantidad: 2, unidad: 'UNIDAD', ref: 'VM-1061', obs: 'Salida para servicio tecnico Navara', user: 'operador' },
  { fecha: '2026-12-08 09:40:00', codigo: 'SCF-ELC-003', tipo: 'SALIDA', cantidad: 50, unidad: 'METRO', ref: 'VM-1067', obs: 'Retiro de metros sueltos desde bobina x100m', user: 'operador' },
  { fecha: '2026-12-08 15:05:00', codigo: 'SCF-SEL-002', tipo: 'SALIDA', cantidad: 2, unidad: 'UNIDAD', ref: 'VM-1070', obs: 'Despacho mostrador Hyundai Accent', user: 'operador' },
  { fecha: '2026-12-09 08:55:00', codigo: 'SCF-PIO-001', tipo: 'ENTRADA', cantidad: 1, unidad: 'BOBINA', ref: 'OC-2026-047', obs: 'Ingreso rollo piola galvanizada 2.0 mm', user: 'achacon' },
  { fecha: '2026-12-09 12:30:00', codigo: 'SCF-PIO-001', tipo: 'SALIDA', cantidad: 45, unidad: 'METRO', ref: 'FAB-092', obs: 'Fabricacion de 22 cables de acelerador', user: 'operador' },
  { fecha: '2026-12-09 17:15:00', codigo: 'SCF-ACE-005', tipo: 'SALIDA', cantidad: 2, unidad: 'UNIDAD', ref: 'VM-1079', obs: 'Despacho camioneta minera L200', user: 'operador' },
  { fecha: '2026-12-10 10:25:00', codigo: 'SCF-ELC-002', tipo: 'SALIDA', cantidad: 25, unidad: 'METRO', ref: 'VM-1084', obs: 'Venta taller electrico Cerro Colorado', user: 'operador' },
  { fecha: '2026-12-10 16:00:00', codigo: 'SCF-ACE-006', tipo: 'ENTRADA', cantidad: 3, unidad: 'UNIDAD', ref: 'OC-2026-049', obs: 'Reposicion cables maquinaria CAT', user: 'achacon' },
  { fecha: '2026-12-11 09:20:00', codigo: 'SCF-PIO-002', tipo: 'SALIDA', cantidad: 25, unidad: 'METRO', ref: 'FAB-096', obs: 'Retiro parcial de funda teflonada para taller', user: 'operador' }
];

function seedDatabase({ customDbPath = null, quiet = false, createInitialBackup = true } = {}) {
  initDatabase(customDbPath);
  const db = getDb();

  // 1. Usuarios base
  const existingUsers = db.prepare('SELECT COUNT(*) AS total FROM usuarios').get().total;
  if (existingUsers === 0) {
    userModel.create({
      username: 'achacon',
      passwordHash: hashPassword('Forza2026!'),
      nombreCompleto: 'Alfredo Chacon Quispe',
      rol: 'ADMIN'
    });
    userModel.create({
      username: 'admin',
      passwordHash: hashPassword('AdminForza2026'),
      nombreCompleto: 'Cristian Carrizales Luna',
      rol: 'ADMIN'
    });
    userModel.create({
      username: 'operador',
      passwordHash: hashPassword('Almacen2026'),
      nombreCompleto: 'Personal de Almacen Forza',
      rol: 'OPERADOR'
    });
  }

  // 2. Categorias base
  DEFAULT_CATEGORIES.forEach((cat) => {
    if (!categoryModel.findByName(cat.nombre)) {
      categoryModel.create(cat);
    }
  });

  // 3. Carga inicial desde plantilla CSV depurada (HU-13)
  const existingProducts = db.prepare('SELECT COUNT(*) AS total FROM productos').get().total;
  if (existingProducts === 0) {
    const csvPath = path.join(__dirname, '..', '..', 'data', 'plantilla_catalogo_forza.csv');
    if (fs.existsSync(csvPath)) {
      const csvText = fs.readFileSync(csvPath, 'utf8');
      inventoryService.importCatalogFromCsv(csvText, { dryRun: false });
    }
  }

  // 4. Historial inicial de movimientos Kardex si esta vacio
  const existingMovs = db.prepare('SELECT COUNT(*) AS total FROM movimientos').get().total;
  if (existingMovs === 0) {
    const adminUser = userModel.findByUsername('achacon');
    const operUser = userModel.findByUsername('operador');

    // Ajustar saldos previos para que tras aplicar movimientos historicos el saldo final quede realista
    HISTORICAL_MOVEMENTS.forEach((item) => {
      const prod = productModel.findByCode(item.codigo);
      if (!prod) return;
      const actor = item.user === 'achacon' ? adminUser : operUser;
      try {
        movementService.registerMovement(
          {
            producto_id: prod.id,
            tipo: item.tipo,
            cantidad: item.cantidad,
            unidad_operacion: item.unidad,
            referencia: item.ref,
            observacion: item.obs,
            fecha: item.fecha
          },
          actor.id
        );
      } catch (_) {
        // Omitir si un movimiento de ejemplo excediera stock en escenario personalizado
      }
    });
  }

  // 5. Respaldo inicial de verificacion (RNF04 / HU-13)
  if (createInitialBackup) {
    const existingBackups = db.prepare('SELECT COUNT(*) AS total FROM respaldos').get().total;
    if (existingBackups === 0) {
      const adminUser = userModel.findByUsername('achacon');
      backupService.createBackup({
        tipo: 'AUTOMATICO',
        usuarioId: adminUser ? adminUser.id : null,
        observacion: 'Respaldo inicial automatico tras carga de catalogo depurado'
      });
    }
  }

  if (!quiet) {
    const stats = productModel.getSummaryStats().totals;
    console.log(
      `Base de datos inicializada: ${stats.total_activos} cables activos, ${stats.total_alertas} alertas de stock minimo.`
    );
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };