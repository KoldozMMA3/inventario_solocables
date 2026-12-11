# Manual Detallado de Usuario y Operacion del Sistema

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Sistema:** Sistema de Gestion de Stock e Inventario de Cables (Version 1.0)  
**Ubicacion:** Arequipa, Peru  
**Dirigido a:** Gerencia / Administracion (`ADMIN`) y Personal de Almacen / Mostrador (`OPERADOR`)  
**Fecha de emision:** 08 de diciembre de 2026 (`EDT 5.3`)  
**Elaborado por:** Cristian Edward Carrizales Luna y Leydi Susan Mamani Delgado

---

## 1. Requisitos, Inicio del Sistema y Almacenamiento de Datos

### 1.1 Como iniciar el sistema en la computadora de tienda
1. Abra la carpeta `inventario_solocables`.
2. Haga doble clic sobre el archivo **`iniciar_sistema.bat`** (o ejecute `npm start` en PowerShell).
3. Espere 2 segundos: el sistema arrancara automaticamente el servidor local en el puerto **`3005`** y abrira el navegador en **`http://localhost:3005`**.
4. Mantenga abierta la ventana de consola mientras el personal utiliza el sistema durante la jornada laboral. Para cerrarlo al final del dia, cierre esa ventana o presione `Ctrl + C`.
5. Si el sistema se encuentra publicado en la nube (Render), el personal solo debe abrir la URL asignada desde Google Chrome o Microsoft Edge sin ejecutar ningun archivo local.

### 1.2 Como se guarda y protege la informacion
- **Base de datos relacional SQLite (`database/inventario_forza.db`):** Todos los cables, categorias, usuarios, sesiones, movimientos del Kardex e historial de respaldos se almacenan automaticamente en tiempo real dentro de un archivo relacional SQLite en modo WAL (`Write-Ahead Logging`), lo que garantiza velocidad (`~1.36–10 ms`) y consistencia ante cortes de energia.
- **Transacciones atomicas:** Cada entrada o salida de stock se procesa dentro de una transaccion `BEGIN IMMEDIATE`; si ocurre un error o el stock es insuficiente, la operacion se revierte por completo sin alterar el saldo.
- **Copias de seguridad automaticas y manuales:** El servidor genera una copia diaria automatica en la carpeta `backups/` y permite al Administrador generar y descargar copias manuales `.db` en cualquier momento para resguardarlas en Google Drive o una memoria USB externa.

---

## 2. Acceso al Sistema y Perfiles de Usuario (`HU-08` / `RNF01`)

Al ingresar a `http://localhost:3005`, el sistema solicita credenciales autorizadas. Las contrasenas se almacenan cifradas mediante `scrypt` con sal aleatoria y cada sesion tiene control de expiracion.

![Pantalla de inicio de sesion](../../docs/img/capturas/01_login.png)

### Credenciales configuradas y alcance por perfil

| Perfil | Usuario | Contrasena Inicial | Modulos Habilitados | Restricciones |
| :--- | :---: | :---: | :--- | :--- |
| **Administrador** | `achacon` | `Forza2026!` | Panel General, Inventario, Movimientos, Alertas, **Reportes**, **Administracion** | Control total del sistema |
| **Administrador (Soporte)** | `admin` | `AdminForza2026` | Panel General, Inventario, Movimientos, Alertas, **Reportes**, **Administracion** | Control total de configuracion |
| **Operador de Almacen** | `operador` | `Almacen2026` | Panel General, Inventario (consulta y alta), Movimientos (Kardex), Alertas | No puede editar fichas, dar bajas, ver reportes, crear usuarios ni descargar respaldos |

---

## 3. Panel General en Tiempo Real (`HU-02` / `HU-04`)

Al iniciar sesion, el **Panel General** muestra el estado instantaneo del almacen:
1. **Indicadores superiores (KPIs):** total de cables activos e inactivos, cantidad de cables en alerta de stock minimo, valorizacion total del inventario en soles (`S/`) y total de operaciones en el Kardex (entradas y salidas).
2. **Existencias por Categoria:** barras proporcionales que resumen la cantidad de cables, valorizacion y alertas en cada una de las 8 categorias automotrices y de metraje.
3. **Alertas Prioritarias de Reposicion:** listado rapido de cables criticos con boton directo **`+ Entrada`** para reponer stock sin cambiar de pantalla.
4. **Ultimos Movimientos (Kardex):** vista de las operaciones mas recientes con usuario responsable.

![Panel general del sistema](../../docs/img/capturas/02_panel_general.png)

---

## 4. Modulo de Inventario de Cables (`HU-01`, `HU-02`, `HU-03`, `HU-04`, `HU-11`)

Esta es la pantalla principal de trabajo diario en mostrador.

![Modulo de inventario y alertas en rojo](../../docs/img/capturas/03_inventario_alertas.png)

### 4.1 Como buscar y filtrar cables en menos de 2 segundos (`RF05`)
1. Haga clic en **Inventario de Cables** en el menu izquierdo.
2. Escriba en la caja de busqueda cualquier dato del cable: codigo (`SCF-ACE-001`), marca (`Toyota`, `CAT`, `Hyundai`), calibre (`14 AWG`, `2.0 mm`) o ubicacion (`Pasillo A`, `Zona Bobinas`).
3. Opcionalmente combine los desplegables **Categoria**, **Marca**, **Estado** (`Solo Activos`, `Solo Inactivos`, `Todos`) o marque la casilla **Solo stock bajo**.
4. El resultado se actualiza automaticamente sin recargar la pagina mostrando el tiempo exacto de respuesta en la esquina derecha.

### 4.2 Interpretacion de colores y columna de ubicacion (`SCC-001`)
- **Fila resaltada en rojo + etiqueta `STOCK BAJO`:** indica que el `Stock Actual` es menor o igual al `Stock Minimo` configurado y requiere reposicion.
- **Etiqueta verde `NORMAL`:** existencias por encima del umbral minimo.
- **Columna `Ubicacion (Estante)`:** indica exactamente en que pasillo, estante, nivel o rack de bobinas se encuentra el cable fisico en almacen.

### 4.3 Como registrar un nuevo cable (12 datos tecnicos obligatorios - `HU-01`)
1. Presione el boton **`+ Nuevo Cable`** en la barra superior del inventario.
2. Complete los 12 campos obligatorios del formulario:
   - `1. Codigo`: identificador unico (ejemplo: `SCF-ACE-010`). El sistema bloquea codigos duplicados.
   - `2. Descripcion Tecnica`: nombre completo del cable y modelo de vehiculo/maquinaria.
   - `3. Tipo de Cable / Categoria`: seleccione una de las categorias vigentes.
   - `4. Marca`: fabricante o marca vehicular (`Toyota`, `Nissan`, `Hyundai`, `Mitsubishi`, `Mazda`, `CAT`, `Forza Fabricacion`, etc.).
   - `5. Calibre o Medida`: grosor, trenzado o calibre electrico (`2.0 mm acero trenzado`, `14 AWG`).
   - `6. Longitud (m)`: longitud en metros de la pieza o de la bobina/rollo (`1.85`, `50`, `100`).
   - `7. Unidad de Venta`: `UNIDAD`, `METRO`, `BOBINA` o `ROLLO`.
   - `8. Precio Unitario (S/)`: precio de referencia en soles.
   - `9. Stock Actual`: cantidad disponible al momento del registro.
   - `10. Stock Minimo`: umbral que activara la alerta visual en rojo.
   - `11. Ubicacion en Estante (SCC-001)`: ubicacion fisica exacta (`Pasillo A - Estante 02 - N1`).
   - `12. Estado`: `ACTIVO` (disponible para venta/movimientos) o `INACTIVO`.
3. Presione **`Guardar Ficha`**.

![Modal de ficha tecnica de 12 campos](../../docs/img/capturas/04_ficha_12_campos.png)

---

## 5. Modulo de Movimientos y Kardex Inmutable (`HU-05`, `HU-06`, `HU-07`)

Existen dos formas de registrar una entrada o salida de mercaderia:

### 5.1 Flujo rapido en 2 clics desde Inventario (`RNF02`)
1. En la tabla de **Inventario de Cables**, presione **`+ Ent.`** (ingreso/compra) o **`- Sal.`** (venta/retiro) en la fila del cable.
2. Digite la **Cantidad**, verifique la **Unidad**, anada opcionalmente una referencia (`VM-1095` o `OC-2026-052`) y presione **`Confirmar`**.

### 5.2 Registro completo y consulta del Kardex
Desde **Movimientos (Kardex)** en el menu izquierdo puede registrar movimientos completos y auditar el historial cronologico:

![Modulo de movimientos y Kardex](../../docs/img/capturas/05_movimientos_kardex.png)

### 5.3 Conversion automatica de metros sueltos vs. bobinas/rollos y bloqueo de negativos (`HU-06`)
- Cuando selecciona un cable cuya unidad base es **`BOBINA`** (ejemplo: 100 m) o **`ROLLO`** (ejemplo: 50 m), el campo **Unidad de Operacion** permite elegir **`METRO`** para despachar cortes sueltos.
- Antes de guardar, la banda de **Vista previa** calcula automaticamente el descuento exacto (por ejemplo: retirar `25 METRO` de una bobina de `100 m` descuenta `0.25 BOBINA`, pasando el stock de `6` a `5.75 BOBINA`).
- Si la cantidad a retirar supera las existencias disponibles, la vista previa cambia a rojo y el servidor **bloquea la operacion**, garantizando que nunca existan saldos negativos.
- En la tabla inferior **Historial Cronologico de Movimientos (Kardex Inmutable)** puede filtrar por codigo, tipo (`Solo Entradas` / `Solo Salidas`) y rango de fechas (`Desde` / `Hasta`). Ningun movimiento puede editarse ni borrarse para proteger la auditoria interna.

---

## 6. Alertas de Stock Minimo (`HU-04` / `RF03`)

Haga clic en **Alertas de Stock** en el menu lateral (o en la insignia roja de la barra superior) para ver exclusivamente los productos que necesitan reposicion, junto con el **Deficit**, la **Reposicion Sugerida** y el boton **`+ Registrar Entrada`** en cada fila.

![Alertas de reposicion](../../docs/img/capturas/06_alertas_reposicion.png)

---

## 7. Reportes Operativos - Solo Administrador (`HU-10` / `RF08`)

Disponible unicamente para cuentas con perfil **Administrador** (`achacon` o `admin`).

![Modulo de reportes operativos](../../docs/img/capturas/07_reportes_existencias.png)

1. Seleccione la pestana requerida:
   - **Existencias Actuales:** listado valorizado de todo el inventario activo.
   - **Productos por Reponer:** listado de cables criticos con cantidad sugerida e inversion estimada en soles.
   - **Historial de Movimientos:** reporte filtrable por rango de fechas (`Desde` / `Hasta`).
2. Presione **`Exportar CSV (Excel)`** para descargar el archivo con codificacion UTF-8 BOM (abre directamente en Microsoft Excel con tildes y columnas ordenadas).
3. Presione **`Imprimir Reporte`** para imprimir en papel o guardar como PDF con encabezado formal de Solo Cables Forza (RUC: `20606979771`).

---

## 8. Administracion y Copias de Seguridad - Solo Administrador (`HU-08`, `HU-09`, `HU-13`)

El modulo de **Administracion** agrupa cuatro subpestanas exclusivas del gerente/administrador:
1. **Usuarios y Roles:** crear cuentas nuevas (`ADMIN` u `OPERADOR`), consultar ultimo acceso y activar o desactivar cuentas.
2. **Categorias:** consultar el total de cables por categoria y registrar nuevas familias de productos.
3. **Carga Inicial CSV:** cargar archivos `.csv` de inventario masivo usando primero **`Validar sin Guardar`** (simulacro que detecta duplicados o errores de formato sin tocar la base de datos) y luego **`Importar al Catalogo`**.
4. **Copias de Seguridad:** consultar el historial de respaldos automaticos y manuales, generar una copia inmediata con **`Generar Respaldo Ahora`** y descargar el archivo `.db` a su equipo mediante **`Descargar .db`**.

![Modulo de administracion y copias de seguridad](../../docs/img/capturas/08_admin_respaldos.png)

### Edicion y Baja Logica de Productos (`HU-09`)
- Desde **Inventario de Cables**, el Administrador cuenta con los botones **`Editar`** (para modificar datos tecnicos, ubicacion o stock minimo) y **`Baja`** (pasa el cable a estado `INACTIVO` sin eliminar su historial previo del Kardex; puede reactivarse filtrando `Solo Inactivos` y presionando **`Activar`**).

---

## 9. Vista Restringida del Perfil Operador de Almacen (`RNF01` / `R06`)

Al ingresar con la cuenta **`operador`**, el sistema oculta las secciones de **Reportes** y **Administracion** y deshabilita los botones de **Editar** y **Baja** en el inventario. Adicionalmente, cualquier intento directo a rutas administrativas del servidor es rechazado con codigo HTTP `403 Forbidden`.

![Vista restringida para operador de almacen](../../docs/img/capturas/09_operador_vista.png)

---

## 10. Solucion de Problemas Frecuentes

| Situacion | Causa Probable | Solucion |
| :--- | :--- | :--- |
| El navegador muestra "No se puede acceder a `localhost:3005`" | La ventana de `iniciar_sistema.bat` fue cerrada o no se ejecuto | Ejecute nuevamente `iniciar_sistema.bat` y mantenga la consola abierta |
| Aparece mensaje *"Stock insuficiente. No se permiten saldos negativos"* | Se intenta retirar una cantidad mayor al saldo disponible | Verifique el stock actual en la ficha o registre primero la entrada de mercaderia pendiente |
| No aparecen las opciones de **Reportes** o **Administracion** | Inicio sesion con cuenta de perfil `OPERADOR` | Cierre sesion e ingrese con la cuenta `achacon` (`ADMIN`) |
| Error al digitar un movimiento ya guardado | El Kardex es inmutable por politica de auditoria | Registre un movimiento compensatorio (`ENTRADA` o `SALIDA`) indicando en observacion *"Ajuste por correccion"* |
| Se requiere trasladar la informacion a otra PC | Cambio de computadora en tienda | Descargue el respaldo `.db` desde *Copias de Seguridad* y copielo como `database/inventario_forza.db` en la nueva instalacion |