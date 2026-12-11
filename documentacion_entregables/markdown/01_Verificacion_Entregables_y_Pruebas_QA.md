# Informe de Verificacion de Entregables y Control de Calidad (QA)

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Entregable:** Hito 4 (Control de Calidad) y Verificacion Integral de Entregables del Acta de Constitucion  
**Fecha de emision:** 01 de diciembre de 2026 (Actualizacion de cierre anticipado: 10 de diciembre de 2026)  
**Version:** 1.0 Final  
**Autores:** Cristian Edward Carrizales Luna (Jefe de Proyecto / Auditor), Leydi Susan Mamani Delgado (Analista / Desarrolladora / QA)  
**Aprobador:** Sr. Alfredo Chacon Quispe (Cliente / Patrocinador)

---

## 1. Proposito del Documento

Este informe respalda la verificacion formal de todos los objetivos, modulos, requisitos funcionales, requisitos no funcionales, historias de usuario y entregables comprometidos en el **Acta de Constitucion (v2.0)** y el **Enunciado del Alcance** del proyecto, incluyendo la evidencia de pruebas tecnicas, pruebas de usabilidad con el personal de almacen y resolucion de defectos antes del lanzamiento oficial en tienda.

---

## 2. Verificacion de Cumplimiento del Acta de Constitucion y EDT

| Codigo EDT | Paquete de Trabajo / Hito | Entregable Comprometido en Acta / EDT | Fecha Planificada | Fecha Real | Respaldo / Evidencia de Cumplimiento | Estado |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| 1.0 / Hito 1 | Analisis de requerimientos | Acta de Constitucion v2.0, Enunciado de Alcance y 5 matrices de gestion aprobadas | 21/09/2026 | 21/09/2026 | `Expediente_Solo_Cables_Forza_corregido.pdf`, `Matrices_Proyecto_Falcar.xlsx` | Validado |
| 2.0 / Hito 2 | Diseno del sistema | Modelo Entidad-Relacion, arquitectura web, esquema de backups y prototipos de interfaz | 07/10/2026 | 07/10/2026 | `database/schema.sql`, `06_Documento_Arquitectura_y_Base_de_Datos` | Validado |
| 3.0 / Hito 3 | Desarrollo de modulos (Sprints 1, 2 y 3 + SCC-001) | Version Alpha integrada (Modulos de Inventario, Movimientos y Administracion) en GitHub | 21/11/2026 | 21/11/2026 | Repositorio `inventario_solocables`, etiqueta `v0.9.0-alpha`, tablero ClickUp | Validado |
| 4.0 / Hito 4 | Pruebas y control de calidad | Matriz de pruebas ejecutadas, pruebas de usabilidad y bugs criticos resueltos | 01/12/2026 | 01/12/2026 | Suite `tests/sistema.test.js` (9/9 aprobadas) y seccion 4 de este informe | Validado |
| 5.0 / Hito 5 | Implementacion y despliegue | Sistema activo, catalogo depurado cargado (30 items), respaldos y capacitacion | 11/12/2026 | 08/12/2026 (Adelanto 3 d) | Etiqueta `v1.0.0`, `data/plantilla_catalogo_forza.csv`, `02_Acta_Transferencia_y_Capacitacion` | Validado |
| 6.0 / Hito 6 | Revision y cierre | Monitoreo inicial, validacion de saldos reales y Acta de Cierre firmada | 16/12/2026 | 10/12/2026 (Adelanto 6 d) | `04_Informe_Final_de_Cierre`, `05_Acta_de_Cierre_del_Proyecto` | Validado |

---

## 3. Matriz de Verificacion de Requisitos del Acta (RF01-RF08 y RNF01-RNF04)

| ID | Requisito Comprometido | HU Asociada | Criterio de Aceptacion | Evidencia Verificada en el Sistema | Resultado |
| :--- | :--- | :---: | :--- | :--- | :---: |
| RF01 | Registrar fichas de cables con 12 atributos tecnicos | HU-01, HU-11 | Valida campos obligatorios e impide codigos duplicados | Modal de 12 campos (`public/index.html`), validacion en `inventoryService.js`, test `CP-03` (HTTP 201 / 409) | Cumple |
| RF02 | Registrar entradas y salidas actualizando stock de forma atomica | HU-05, HU-06 | Suma entradas, descuenta salidas y bloquea saldos negativos | Transaccion SQLite `BEGIN IMMEDIATE` en `movementService.js`, conversion metro/bobina, tests `CP-05` y `CP-06` | Cumple |
| RF03 | Alertas visuales automaticas de stock minimo | HU-04 | Resalta en rojo los articulos con `stock_actual <= stock_minimo` | Filas `.row-low-stock`, insignia `STOCK BAJO`, vista dedicada `/api/alertas`, captura `03_inventario_alertas.png` | Cumple |
| RF04 | Consultar existencias actuales en tiempo real | HU-02 | Muestra cantidad disponible, unidad de venta y ubicacion | Consulta en vivo `GET /api/productos` y KPIs del Panel General (`02_panel_general.png`) | Cumple |
| RF05 | Buscar y filtrar por codigo, nombre, categoria, marca o calibre | HU-03 | Filtra coincidencias sin recargar la vista en menos de 2 s | Filtros combinados en `fetchInventoryTable()`, latencia medida `1.36 ms` API / `10 ms` navegador (`CP-04`, `CP-09`) | Cumple |
| RF06 | Editar productos, fijar stock minimo y baja logica | HU-09 | Actualiza parametros y desactiva sin borrar historial previo | Endpoints `PUT /api/productos/:id`, `PATCH /estado`, historial intacto verificado en `CP-07` | Cumple |
| RF07 | Consultar historial detallado de movimientos | HU-07 | Lista cronologicamente fecha, cable, tipo, cantidad y observacion | Tabla `movimientos` sin endpoints de borrado, vista Kardex filtrable (`05_movimientos_kardex.png`) | Cumple |
| RF08 | Generar reportes basicos de existencias y reposicion | HU-10 | Emite vista consolidada lista para revision o impresion | Modulo Reportes con 3 pestanas, impresion limpia y exportacion CSV Excel (`07_reportes_existencias.png`, `CP-08`) | Cumple |
| RNF01 | Seguridad con login por credenciales y control de roles | HU-08 | Bloquea rutas administrativas a no autenticados u operadores | Hash `scrypt` + sesiones BD + middleware `requireAdmin` (HTTP 401/403 verificado en `CP-01`, `CP-02` y `09_operador_vista.png`) | Cumple |
| RNF02 | Interfaz sencilla y flujo maximo de 3 clics | HU-12 | Operador consulta o registra movimiento en maximo 3 clics | Botones rapidos `+ Ent.` / `- Sal.` en cada fila permiten operar en 2 clics; probado con personal de tienda | Cumple |
| RNF03 | Rendimiento agil (< 2 segundos) y disponibilidad laboral | HU-12 | Busquedas y guardado procesados en menos de 2 segundos | Promedio medido en 20 iteraciones: `1.36 ms` (99.9% por debajo del limite de 2000 ms) | Cumple |
| RNF04 | Respaldos periodicos y arquitectura modular en GitHub | HU-13 | Copias de seguridad programadas y codigo versionado modular | Respaldo automatico diario + manual descargable (`.db` verificado en `CP-08` y `08_admin_respaldos.png`) | Cumple |

### Verificacion de Exclusiones (Proteccion de Linea Base - Riesgo R01)
Se confirmo que las funciones excluidas en el Acta (`HU-14`: pasarelas de pago con tarjeta, facturacion electronica SUNAT, integracion contable externa y aplicacion movil nativa) **no fueron incorporadas en la v1.0**, quedando documentadas en el backlog para evaluacion de Fase 2. Asimismo, la solicitud aprobada **SCC-001** (`HU-11`: campo ubicacion fisica en estante/pasillo) fue implementada y verificada en base de datos (`001_scc001_ubicacion.sql`), interfaz y reportes.

---

## 4. Resultados de Pruebas Automatizadas y Pruebas Funcionales (Hito 4)

### 4.1 Evidencia de Ejecucion de la Suite Automatizada (`npm test`)
Ejecutada con el motor nativo de pruebas de Node.js (`tests/sistema.test.js`) sobre una base de datos aislada con los 30 productos del catalogo inicial:

| Caso | Modulo / Requisito | Descripcion de la Prueba | Tiempo (ms) | Estado |
| :--- | :--- | :--- | :---: | :---: |
| CP-01 | Seguridad (`RNF01`) | Rechazo de peticiones sin sesion (401) y contrasenas invalidas (401) | 135.01 | Aprobado |
| CP-02 | Roles (`RNF01` / `R06`) | Bloqueo HTTP 403 al perfil Operador en reportes, usuarios y respaldos; acceso 200 a Admin | 9.41 | Aprobado |
| CP-03 | Inventario (`RF01` / `SCC-001`) | Alta de cable con 12 campos, rechazo de codigo duplicado (409) y campos incompletos (400) | 7.53 | Aprobado |
| CP-04 | Busqueda (`RF04` / `RF05`) | Filtrado multicriterio por marca (`CAT`), estado y ubicacion (`Zona Bobinas`) | 3.29 | Aprobado |
| CP-05 | Movimientos (`RF02`) | Entrada (+5), salida (-12) activando alerta y bloqueo estricto de saldo negativo (400) | 9.83 | Aprobado |
| CP-06 | Unidades (`HU-06`) | Retiro de 25 metros sueltos sobre bobina de 100 m descuenta 0.25 bobinas; bloqueo de exceso | 4.84 | Aprobado |
| CP-07 | Baja logica (`RF03`, `RF06`, `RF07`) | Presencia en alertas, baja logica a `INACTIVO`, preservacion de Kardex y bloqueo de movimientos | 8.36 | Aprobado |
| CP-08 | Reportes y Backup (`RF08`, `RNF04`) | Exportacion CSV de existencias, reporte de reposicion, simulacro/importacion CSV y backup `.db` | 14.87 | Aprobado |
| CP-09 | Rendimiento (`RNF03`) | 20 consultas filtradas consecutivas; promedio `1.36 ms` por consulta (< 2000 ms) | 27.62 | Aprobado |

**Resumen de ejecucion:** 9 de 9 casos aprobados (`100%`), 0 fallidos, duracion total `655.30 ms`.

### 4.2 Pruebas de Usabilidad en Mostrador (`EDT 4.2` - 27/11 al 30/11/2026)

| Tarea Evaluada | Meta del Acta | Resultado Medido | Observacion del Personal | Cumple |
| :--- | :---: | :---: | :--- | :---: |
| Consultar stock y ubicacion de un cable por marca o codigo | <= 3 clics / < 2 s | 1 clic + escritura / 1.2 s | Elimina revision manual de cuadernos | Si |
| Registrar entrada de compra desde listado | <= 3 clics | 2 clics (`+ Ent.` -> Confirmar) | Flujo directo y claro | Si |
| Registrar salida por venta de mostrador | <= 3 clics | 2 clics (`- Sal.` -> Confirmar) | Vista previa advierte antes de guardar | Si |
| Identificar cables por reponer | Visual inmediata | 1 clic (Panel o Alertas) | Resaltado en rojo facil de distinguir | Si |
| Emitir y exportar reporte de reposicion (Admin) | Acceso protegido | 2 clics (`Reportes` -> `Exportar CSV`) | Abre directamente en Excel sin errores de tildes | Si |

---

## 5. Registro de Defectos Detectados y Resueltos

![Resumen de Pruebas QA y Defectos](../graficas/grafica_pruebas_qa.svg)

| ID Bug | Fase / Sprint | Severidad | Descripcion del Defecto | Solucion Aplicada | Estado |
| :--- | :--- | :---: | :--- | :--- | :---: |
| BUG-01 | Sprint 2 (`HU-06`) | Critico | Error de calculo al retirar metros sueltos desde bobinas completas por mezcla de unidades | Modulo `src/utils/units.js` con conversion estandarizada y prueba `CP-06` | Cerrado |
| BUG-02 | Sprint 2 (`HU-06`) | Critico | Riesgo de saldo negativo ante salidas simultaneas | Transaccion atomica `BEGIN IMMEDIATE` + restriccion `CHECK (stock_actual >= 0)` | Cerrado |
| BUG-03 | Sprint 3 (`HU-08`) | Medio | Operador podia consultar URL directa `/api/reportes/existencias` | Refuerzo del middleware `requireAdmin` en todas las rutas administrativas | Cerrado |
| BUG-04 | Sprint 3 (`HU-09`) | Medio | Cable en baja logica seguia apareciendo en selector de movimientos | Filtro `estado=ACTIVO` en selector y validacion en `movementService.js` | Cerrado |
| BUG-05 | Fase 4 (`4.1`) | Medio | Exportacion CSV abria con caracteres alterados en Excel | Se agrego marca UTF-8 BOM (`\uFEFF`) en `csvParser.js` | Cerrado |
| BUG-06 | Fase 4 (`4.1`) | Medio | Respaldos ejecutados durante pruebas se almacenaban en carpeta de produccion | Lectura dinamica de `BACKUP_DIR` en `backupService.js` | Cerrado |
| BUG-07 | Fase 4 (`4.2`) | Menor | Selectores de filtro en Inventario se apilaban verticalmente en 1366 px | Ajuste CSS en `.filters-row select` e `.inline-filters` | Cerrado |
| BUG-08 | Fase 4 (`4.2`) | Menor | Botones de acciones en tabla de Inventario requerian desplazamiento lateral | Cuadricula compacta 2x2 (`.actions-cell`) sin scroll horizontal | Cerrado |
| BUG-09 | Fase 4 (`4.2`) | Menor | Campo 12 (Estado) aparecia antes que campo 11 (Ubicacion) en modal | Reordenamiento secuencial de campos 1 a 12 en `public/index.html` | Cerrado |
| BUG-10 | Fase 4 (`4.2`) | Menor | Falta de vista previa antes de confirmar salidas en metros desde bobina | Banda de vista previa en vivo en modal rapido y formulario Kardex | Cerrado |
| BUG-11 | Fase 4 (`4.2`) | Menor | Etiqueta de alertas en barra superior no se actualizaba al cambiar de vista | Sincronizacion de `updateAlertBadges()` al cargar Dashboard y Alertas | Cerrado |

**Total de defectos:** 11 detectados, 11 cerrados (`100%`). Cero defectos criticos o medios pendientes al cierre del Hito 4.

---

## 6. Conformidad de Verificacion

| Responsable | Cargo / Rol | Firma | Fecha |
| :--- | :--- | :---: | :---: |
| Cristian Edward Carrizales Luna | Jefe de Proyecto / Auditor QA | ____________________ | 01/12/2026 |
| Sr. Alfredo Chacon Quispe | Cliente / Patrocinador - Solo Cables Forza | ____________________ | 10/12/2026 |