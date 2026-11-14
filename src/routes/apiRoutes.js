const express = require('express');
const { requireAuth, requireAdmin } = require('../middlewares/authMiddleware');
const authController = require('../controllers/authController');
const inventoryController = require('../controllers/inventoryController');
const movementController = require('../controllers/movementController');
const backupController = require('../controllers/backupController');

const router = express.Router();

// Verificacion de estado para monitoreo y despliegue cloud
router.get('/health', (req, res) => {
  res.json({
    estado: 'OK',
    sistema: 'Inventario Solo Cables Forza',
    ruc: '20606979771',
    fecha: new Date().toISOString()
  });
});

// Autenticacion (HU-08 / RNF01)
router.post('/auth/login', authController.login);
router.post('/auth/logout', requireAuth, authController.logout);
router.get('/auth/me', requireAuth, authController.me);

// Panel general y alertas (HU-02 / HU-04)
router.get('/dashboard', requireAuth, inventoryController.getDashboard);
router.get('/alertas', requireAuth, inventoryController.listAlerts);

// Categorias y Modulo de Inventario (HU-01 / HU-02 / HU-03 / HU-09 / HU-11)
router.get('/categorias', requireAuth, inventoryController.listCategories);
router.post('/categorias', requireAuth, requireAdmin, inventoryController.createCategory);

router.get('/productos', requireAuth, inventoryController.listProducts);
router.get('/productos/:id', requireAuth, inventoryController.getProduct);
router.post('/productos', requireAuth, inventoryController.createProduct);
router.put('/productos/:id', requireAuth, requireAdmin, inventoryController.updateProduct);
router.patch(
  '/productos/:id/stock-minimo',
  requireAuth,
  requireAdmin,
  inventoryController.updateMinimumStock
);
router.patch(
  '/productos/:id/estado',
  requireAuth,
  requireAdmin,
  inventoryController.changeStatus
);

// Modulo de Movimientos / Kardex (HU-05 / HU-06 / HU-07)
router.get('/movimientos', requireAuth, movementController.listMovements);
router.post('/movimientos', requireAuth, movementController.createMovement);

// Modulo de Administracion: Reportes, Usuarios, Carga Inicial y Backups (HU-08 / HU-10 / HU-13)
router.get('/reportes/existencias', requireAuth, requireAdmin, movementController.stockReport);
router.get('/reportes/reposicion', requireAuth, requireAdmin, movementController.restockReport);
router.get('/reportes/movimientos', requireAuth, requireAdmin, movementController.movementsReport);
router.get('/reportes/exportar/:tipo', requireAuth, requireAdmin, movementController.exportCsv);

router.get('/usuarios', requireAuth, requireAdmin, authController.listUsers);
router.post('/usuarios', requireAuth, requireAdmin, authController.createUser);
router.patch('/usuarios/:id', requireAuth, requireAdmin, authController.updateUser);

router.post('/importar/catalogo', requireAuth, requireAdmin, inventoryController.importCsv);

router.get('/respaldos', requireAuth, requireAdmin, backupController.listBackups);
router.post('/respaldos', requireAuth, requireAdmin, backupController.createBackup);
router.get('/respaldos/:id/descargar', requireAuth, requireAdmin, backupController.downloadBackup);

module.exports = router;