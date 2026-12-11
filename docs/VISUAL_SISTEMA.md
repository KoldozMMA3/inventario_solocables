# Guia Visual del Sistema y Evidencia de Implementacion

**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Cliente:** Solo Cables Forza (RUC: 20606979771)  
**Version:** 1.0 (Produccion)  
**Fecha de verificacion:** 11 de diciembre de 2026

Este documento muestra las pantallas reales del sistema en ejecucion y su correspondencia directa con las Historias de Usuario (`HU-01` a `HU-13`), los requisitos del Acta de Constitucion y el cambio aprobado `SCC-001`.

---

## 1. Control de Acceso y Autenticacion (`HU-08` / `RNF01`)

Pantalla inicial de ingreso con identidad grafica de Solo Cables Forza. Las credenciales se validan contra hashes `scrypt` en el servidor y establecen una sesion autenticada con control de expiracion.

![Pantalla de inicio de sesion](img/capturas/01_login.png)

---

## 2. Panel General en Tiempo Real (`HU-02` / `HU-04`)

Vista principal que resume el estado actual del almacen: total de cables activos e inactivos, alertas de stock minimo, valorizacion del inventario en soles (`S/`), distribucion por categoria, lista de alertas prioritarias con boton directo de reposicion y ultimos movimientos del Kardex.

![Panel general del sistema](img/capturas/02_panel_general.png)

---

## 3. Modulo de Inventario, Filtros y Alertas Visuales (`HU-01`, `HU-02`, `HU-03`, `HU-04`, `HU-11`)

Tabla principal del catalogo con busqueda instantanea sin recarga de vista (`~10 ms`), filtros por categoria, marca, estado y alerta de stock. Los articulos cuyo stock es menor o igual al minimo se resaltan automaticamente en rojo (`RF03`). Incluye la columna **Ubicacion (Estante)** incorporada mediante la solicitud de cambio `SCC-001` y botones rapidos `+ Ent.` / `- Sal.` para operar en 2 clics (`RNF02`).

![Modulo de inventario y alertas en rojo](img/capturas/03_inventario_alertas.png)

---

## 4. Ficha Tecnica de 12 Atributos (`HU-01` / `RF01` / `SCC-001`)

Formulario modal de registro y edicion que valida los 12 campos obligatorios acordados en el Acta de Constitucion v2.0 y bloquea codigos duplicados (`R07`).

![Modal de ficha tecnica de 12 datos](img/capturas/04_ficha_12_campos.png)

---

## 5. Modulo de Movimientos y Kardex Inmutable (`HU-05`, `HU-06`, `HU-07` / `RF02`, `RF07`)

Pantalla para registrar entradas y salidas de mercaderia con vista previa en vivo del saldo resultante. Como resultado de la retrospectiva del Sprint 2 (`HU-06`), incorpora conversion estandarizada cuando se retiran metros sueltos desde una bobina o rollo completo (ejemplo visible: retiro de `25 METRO` sobre bobina de `100 m` descuenta `0.25 BOBINA`), bloqueando cualquier retiro que genere saldo negativo. En la parte inferior muestra el historial cronologico inmutable filtrable por fecha y tipo.

![Modulo de movimientos y Kardex](img/capturas/05_movimientos_kardex.png)

---

## 6. Panel de Alertas de Reposicion (`HU-04` / `RF03`)

Vista enfocada en los cables que alcanzaron o bajaron de su stock minimo. Calcula automaticamente el deficit y la cantidad sugerida de reposicion, permitiendo registrar el ingreso desde la misma fila.

![Alertas de reposicion](img/capturas/06_alertas_reposicion.png)

---

## 7. Reportes Operativos y Exportacion (`HU-10` / `RF08`)

Acceso exclusivo del perfil **Administrador**. Permite consultar existencias valorizadas, productos criticos por reponer e historial de movimientos por rango de fechas, con exportacion directa a formato **CSV (compatible con Excel)** e impresion limpia.

![Modulo de reportes operativos](img/capturas/07_reportes_existencias.png)

---

## 8. Administracion y Copias de Seguridad (`HU-08`, `HU-09`, `HU-13` / `RNF04`, `R05`)

Panel exclusivo de **Administrador** organizado en cuatro pestanas: gestion de cuentas/roles, categorias, carga masiva CSV con validacion previa (`dry-run`) y gestion de copias de seguridad de la base de datos SQLite (automaticas y manuales) con descarga directa del archivo `.db`.

![Modulo de administracion y copias de seguridad](img/capturas/08_admin_respaldos.png)

---

## 9. Verificacion de Control de Roles: Perfil Operador (`RNF01` / `R06`)

Al iniciar sesion con una cuenta de perfil **Operador de Almacen** (`operador`), el sistema oculta las secciones de **Reportes** y **Administracion** y retira las opciones de edicion y baja logica en la tabla de inventario, ademas de bloquear dichas rutas en el backend con respuesta HTTP `403 Forbidden`.

![Vista restringida para operador de almacen](img/capturas/09_operador_vista.png)

---

## 10. Evidencia de Seguimiento Agil (Tablero Scrum en ClickUp)

Tablero Scrum utilizado durante los Sprints 1 a 4 con las 13 Historias de Usuario (`HU-01` a `HU-13`) completadas y validadas segun la Definition of Done (DoD).

![Tablero Scrum en ClickUp](img/clickUp.png)