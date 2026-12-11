# Sistema de Gestion de Stock e Inventario - Solo Cables Forza

Aplicacion web desarrollada para **Solo Cables Forza** (RUC: `20606979771`, Arequipa - Peru), empresa especializada en la comercializacion y fabricacion de cables automotrices y de maquinaria pesada. El sistema reemplaza el control manual en cuadernos por una plataforma centralizada con control de stock en tiempo real, Kardex inmutable, alertas automaticas de reposicion y acceso diferenciado por roles.

Proyecto desarrollado en el curso de **Gestion de Proyectos** de la Facultad de Ingenieria y Software - **Universidad La Salle** (Arequipa).

## Equipo y Roles del Proyecto

| Integrante | Rol en el Proyecto |
| :--- | :--- |
| Sr. Alfredo Chacon Quispe | Cliente / Patrocinador / Product Owner (Gerente Propietario de Solo Cables Forza) |
| Cristian Edward Carrizales Luna | Jefe de Proyecto / Scrum Master / Desarrollador / Auditor de Codigo |
| Leydi Susan Mamani Delgado | Analista / Desarrolladora de Software / QA |
| Prof. Carlos Munoz Unda | Docente Evaluador del Curso |

## Alcance Funcional Implementado (Version 1.0)

El sistema cubre el 100% de las 13 Historias de Usuario (`HU-01` a `HU-13`, 52 Story Points), los 8 Requisitos Funcionales (`RF01` a `RF08`), los 4 Requisitos No Funcionales (`RNF01` a `RNF04`) y la solicitud de cambio aprobada `SCC-001`.

### 1. Modulo de Inventario (`Sprint 1` + `SCC-001`)
- Registro y gestion de fichas tecnicas con **12 atributos obligatorios**: codigo unico, descripcion tecnica, tipo de cable/categoria, marca, calibre/medida, longitud (m), unidad de venta (`UNIDAD`, `METRO`, `BOBINA`, `ROLLO`), precio unitario (S/), stock actual, stock minimo, ubicacion fisica en estante/pasillo (`SCC-001` / `HU-11`) y estado (`ACTIVO` / `INACTIVO`).
- Consulta de stock disponible en tiempo real con busqueda instantanea y filtros multicriterio (codigo, descripcion, marca, categoria, estado y solo alertas) sin recargar la pagina (`< 2 s`, promedio medido en pruebas: `1.36 ms` en API / `~10 ms` en vista web).
- Alertas visuales automaticas resaltadas en rojo cuando `stock_actual <= stock_minimo` (`RF03` / `HU-04`).
- Baja logica de cables descontinuados conservando integro su historial previo (`RF06` / `HU-09`).

### 2. Modulo de Movimientos / Kardex (`Sprint 2`)
- Registro atomico de **entradas** (compras/reposiciones) y **salidas** (ventas/retiros a taller) mediante transacciones SQLite `BEGIN IMMEDIATE` (`RF02`).
- Bloqueo estricto de saldos negativos tanto en la interfaz como en el backend (`HU-06`).
- Regla estandarizada de conversion de unidades implementada tras la retrospectiva del Sprint 2: permite retirar metros sueltos desde bobinas o rollos completos calculando el equivalente exacto sin mezclar unidades incompatibles.
- Historial cronologico inmutable de operaciones filtrable por codigo, tipo de movimiento y rango de fechas (`RF07` / `HU-07`).
- Flujo operativo simplificado de **2 clics** desde la tabla de inventario para entradas y salidas rapidas (`RNF02`).

### 3. Modulo de Administracion, Reportes y Respaldos (`Sprint 3` y `Sprint 4`)
- Inicio de sesion con contrasenas cifradas (`scrypt` + sal aleatoria) y control de sesiones persistentes (`RNF01` / `HU-08`).
- Separacion de permisos entre **Administrador** y **Operador de Almacen**: el operador no puede editar fichas, dar bajas, gestionar usuarios, emitir reportes ni alterar respaldos (`R06`).
- Reportes operativos de existencias valorizadas, productos criticos por reponer e historial de movimientos, con exportacion directa a **CSV (Excel)** y formato listo para impresion (`RF08` / `HU-10`).
- Importacion masiva de catalogo depurado desde plantilla CSV con modo simulacro (`Validar sin Guardar`) antes de insertar (`HU-13` / `R07`).
- Copias de seguridad automaticas y manuales de la base de datos con `wal_checkpoint(TRUNCATE)` y descarga directa del archivo `.db` (`RNF04` / `R05`).

### Exclusiones Confirmadas (Diferidas a Fase 2 - `HU-14`)
- No incluye pasarelas de pago ni cobros con tarjeta.
- No incluye facturacion electronica SUNAT ni emision de boletas/facturas.
- No incluye integracion contable externa ni gestion de planillas/RRHH.
- No incluye aplicaciones moviles nativas (acceso via navegador web).

## Arquitectura y Estructura del Repositorio

```text
inventario_solocables/
├── data/
│   └── plantilla_catalogo_forza.csv    # Catalogo inicial depurado (30 cables automotrices y metraje)
├── database/
│   ├── schema.sql                      # Modelo relacional (usuarios, sesiones, categorias, productos, movimientos, respaldos)
│   └── migrations/
│       └── 001_scc001_ubicacion.sql    # Migracion correspondiente al cambio aprobado SCC-001
├── backups/                            # Repositorio local de copias de seguridad (.db)
├── docs/
│   ├── VISUAL_SISTEMA.md               # Recorrido visual del sistema con capturas reales
│   └── img/                            # Logo, tablero ClickUp y capturas de pantalla
├── documentacion_entregables/
│   ├── Manual_de_Usuario_Detallado_Solo_Cables_Forza.pdf
│   ├── excel/                          # Matrices de cierre, QA, auditoria EVM y actas (.xlsx)
│   ├── markdown/                       # Entregables de gestion, QA, transferencia y cierre (.md)
│   └── graficas/                       # Graficas estadisticas del proyecto (.svg)
├── public/
│   ├── index.html                      # Interfaz web responsiva (6 vistas)
│   ├── css/styles.css                  # Hoja de estilos corporativa
│   ├── js/api.js                       # Cliente HTTP, formateadores y conversion de unidades
│   └── js/app.js                       # Controladores de interfaz y eventos
├── src/
│   ├── config/env.js                   # Configuracion general y variables de entorno
│   ├── db/connection.js                # Conexion SQLite nativa (node:sqlite) y transacciones atomicas
│   ├── db/seed.js                      # Carga inicial de usuarios, categorias, catalogo y Kardex base
│   ├── models/                         # Capa de acceso a datos (SQL)
│   ├── services/                       # Reglas de negocio (inventario, movimientos, auth, respaldos)
│   ├── controllers/                    # Controladores HTTP
│   ├── middlewares/                    # Autenticacion por sesion, control de roles y manejo de errores
│   ├── routes/apiRoutes.js             # Definicion de endpoints REST
│   ├── utils/                          # Seguridad scrypt, parser CSV, unidades y scripts CLI
│   ├── app.js                          # Configuracion de Express
│   └── server.js                       # Arranque del servidor y programador de respaldos
├── tests/
│   └── sistema.test.js                 # Suite automatizada de pruebas QA (CP-01 a CP-09)
├── Dockerfile                          # Contenedor para despliegue en la nube
├── render.yaml                         # Configuracion de despliegue en Render
├── iniciar_sistema.bat                 # Acceso directo de ejecucion local en Windows
└── package.json
```

## Requisitos e Instalacion Local

### Requisitos previos
- **Node.js 22.5 o superior** (utiliza el modulo nativo `node:sqlite`, sin compilacion de binarios nativos).
- **npm 10 o superior**.

### Pasos de ejecucion

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/KoldozMMA3/inventario_solocables.git
   cd inventario_solocables
   ```

2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Iniciar el sistema (crea y pobla automaticamente la base de datos SQLite la primera vez):
   ```bash
   npm start
   ```
   En Windows tambien puede ejecutarse con doble clic sobre `iniciar_sistema.bat`.

4. Abrir en el navegador:
   `http://localhost:3005`

## Credenciales de Acceso para Revision

> **Nota de seguridad:** Las credenciales listadas a continuacion estan habilitadas temporalmente para la revision y evaluacion del sistema. Una vez concluida la validacion final, las contrasenas seran modificadas por el administrador de Solo Cables Forza para que unicamente el personal autorizado tenga acceso.

| Perfil | Usuario | Contrasena | Permisos |
| :--- | :--- | :--- | :--- |
| Administrador (Gerente) | `achacon` | `Forza2026!` | Control total: inventario, movimientos, edicion, bajas, reportes, usuarios, carga CSV y respaldos |
| Administrador (Soporte) | `admin` | `AdminForza2026` | Control total de administracion y configuracion |
| Operador de Almacen | `operador` | `Almacen2026` | Consulta de stock, registro de nuevos cables, alertas, entradas/salidas y lectura de Kardex |

## Comandos Utiles

| Comando | Descripcion |
| :--- | :--- |
| `npm start` | Inicia el servidor web en el puerto configurado (`PORT=3005` por defecto). |
| `npm run seed` | Inicializa la base de datos con el catalogo depurado y movimientos base. |
| `npm test` | Ejecuta la suite automatizada de pruebas QA (`CP-01` a `CP-09`) en una BD temporal aislada. |
| `npm run backup` | Genera manualmente una copia de seguridad verificada en la carpeta `backups/`. |
| `npm run import:csv` | Importa registros desde `data/plantilla_catalogo_forza.csv`. |

## Despliegue en la Nube

El repositorio incluye configuracion lista para despliegue en **Render** (`render.yaml`) o mediante contenedor **Docker** (`Dockerfile`), exponiendo el endpoint de monitoreo `GET /api/health`.

## Estrategia de Ramas en Git

El desarrollo se organizo siguiendo el flujo definido en la EDT 3.1:
- `main`: versiones estables liberadas (`v0.9.0-alpha`, `v1.0.0`).
- `develop`: rama de integracion donde se fusionaron los incrementos de cada Sprint tras revision cruzada.
- `feature/*`: ramas especificas por Sprint y control de cambios (`feature/sprint1-inventario`, `feature/sprint2-movimientos`, `feature/sprint3-administracion`, `feature/scc-001-ubicacion`, `feature/sprint4-qa-pruebas`, `feature/sprint4-despliegue-backups`).

## Documentacion y Evidencia Visual

- Recorrido visual completo con capturas del sistema: [docs/VISUAL_SISTEMA.md](docs/VISUAL_SISTEMA.md)
- Entregables de verificacion, transferencia, lecciones aprendidas e informe final (Markdown): [documentacion_entregables/markdown/](documentacion_entregables/markdown/)
- Matrices de cierre en Microsoft Excel: [documentacion_entregables/excel/Matrices_Cierre_Solo_Cables_Forza.xlsx](documentacion_entregables/excel/Matrices_Cierre_Solo_Cables_Forza.xlsx)
- Manual de usuario ilustrado (PDF): [documentacion_entregables/Manual_de_Usuario_Detallado_Solo_Cables_Forza.pdf](documentacion_entregables/Manual_de_Usuario_Detallado_Solo_Cables_Forza.pdf)
