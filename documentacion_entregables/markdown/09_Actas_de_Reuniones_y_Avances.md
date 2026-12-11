# Registro de Reuniones de Avance, Validacion de Interfaz y Acuerdos

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Procesos PMBOK:** Gestionar las Comunicaciones, Dirigir y Gestionar el Trabajo, Monitorear y Controlar, Control Integrado de Cambios  
**Periodo documentado:** 25 de octubre al 06 de diciembre de 2026  
**Responsable de actas:** Cristian Edward Carrizales Luna (Jefe de Proyecto)

---

## Resumen Cronologico de Reuniones Ejecutadas

| Acta | Fecha | Modalidad | Etapa / Hito Asociado | Objetivo Principal | Estado |
| :-: | :---: | :--- | :--- | :--- | :---: |
| ACTA-R01 | 25/10/2026 | Presencial en tienda | Cierre Sprint 1 (Inventario) | Revision de interfaz inicial de inventario, ficha tecnica y alertas en rojo | Aprobada |
| ACTA-R02 | 08/11/2026 | Presencial + Demo | Cierre Sprint 2 (Movimientos) | Validacion de Kardex, solucion de metros vs bobinas (`HU-06`) y acuerdo DoR | Aprobada |
| ACTA-R03 | 18/11/2026 | Google Meet | Cierre Sprint 3 y Cambios | Validacion de roles, aprobacion de `SCC-001` (ubicacion) y diferimiento `HU-14` | Aprobada |
| ACTA-R04 | 06/12/2026 | Google Meet (demo en vivo) | Pre-Lanzamiento (Fase 5) | Presentacion previa de la interfaz completa, ajustes finales y luz verde a capacitacion | Aprobada |

---

## Reunion N. 01 (ACTA-R01) - Revision de Interfaz de Inventario (Sprint 1)

- **Fecha y hora:** 25 de octubre de 2026, 16:00 - 17:15 hrs.
- **Lugar / Medio:** Local comercial de Solo Cables Forza (Arequipa).
- **Asistentes:** Sr. Alfredo Chacon Quispe (Gerente / Patrocinador), Cristian Edward Carrizales Luna (Jefe de Proyecto / Desarrollador), Leydi Susan Mamani Delgado (Analista / Desarrolladora).

### Agenda y Desarrollo
1. Presentacion del primer incremento funcional correspondiente al **Modulo de Inventario (`HU-01` a `HU-04`)**.
2. Demostracion de registro de fichas de cables automotrices y de metraje, busqueda sin recarga de pagina y clasificacion por categorias.
3. Revision de la propuesta grafica (paleta azul marino corporativa acorde al logotipo de la empresa).

### Observaciones del Cliente y Acuerdos de Cambio
| N. | Observacion / Cambio Solicitado | Responsable | Fecha Compromiso | Estado |
| :-: | :--- | :--- | :---: | :---: |
| 1 | Mantener colores sobrios (azul marino y fondo claro) para facilitar la lectura prolongada en mostrador. | Leydi Mamani | 28/10/2026 | Cumplido |
| 2 | Resaltar la fila completa en rojo suave con borde izquierdo rojo cuando el stock sea menor o igual al minimo. | Cristian Carrizales | 28/10/2026 | Cumplido |
| 3 | Agregar una casilla rapida "Solo stock bajo" junto a los filtros de marca y categoria. | Cristian Carrizales | 30/10/2026 | Cumplido |

---

## Reunion N. 02 (ACTA-R02) - Validacion de Kardex y Ajuste de Unidades (Sprint 2)

- **Fecha y hora:** 08 de noviembre de 2026, 17:00 - 18:30 hrs.
- **Lugar / Medio:** Local comercial de Solo Cables Forza (demostracion practica en equipo de tienda).
- **Asistentes:** Sr. Alfredo Chacon Quispe, Cristian Edward Carrizales Luna, Leydi Susan Mamani Delgado, Personal de Almacen (consulta operativa).

### Agenda y Desarrollo
1. Revision del **Modulo de Movimientos / Kardex (`HU-05`, `HU-06`, `HU-07`)**.
2. Analisis de la incidencia detectada durante la semana con retiros de metros sueltos sobre bobinas de 100 m y rollos de 50 m (`HU-06`), que genero 3.6 dias de retrabajo interno.
3. Prueba en vivo de la regla estandarizada de conversion (`src/utils/units.js`) y verificacion del bloqueo automatico contra saldos negativos mediante transacciones SQLite `BEGIN IMMEDIATE`.

### Observaciones del Cliente y Acuerdos de Cambio
| N. | Observacion / Cambio Solicitado | Responsable | Fecha Compromiso | Estado |
| :-: | :--- | :--- | :---: | :---: |
| 1 | Aprobar la conversion automatica entre metros sueltos y bobinas/rollos completos (ej. 25 m = 0.25 bobina). | Equipo de Proyecto | 08/11/2026 | Cumplido |
| 2 | Mostrar una vista previa del nuevo saldo antes de presionar Confirmar para evitar errores de digitacion. | Cristian Carrizales | 12/11/2026 | Cumplido |
| 3 | Aplicar Definition of Ready (DoR) validando datos reales del almacen antes de iniciar el Sprint 3. | Cristian Carrizales / Leydi Mamani | 09/11/2026 | Cumplido |

---

## Reunion N. 03 (ACTA-R03) - Control de Cambios SCC-001, Seguridad y Cierre Alpha (Sprint 3)

- **Fecha y hora:** 18 de noviembre de 2026, 19:00 - 20:15 hrs.
- **Lugar / Medio:** Videollamada por Google Meet con tablero ClickUp compartido.
- **Asistentes:** Sr. Alfredo Chacon Quispe, Cristian Edward Carrizales Luna, Leydi Susan Mamani Delgado.

### Agenda y Desarrollo
1. Validacion del **Modulo de Administracion y Seguridad (`HU-08`, `HU-09`, `HU-10`)**: acceso con contrasenas cifradas, separacion de vistas entre `ADMIN` y `OPERADOR`, baja logica de cables descontinuados y reportes exportables.
2. Evaluacion formal del **Control Integrado de Cambios**:
   - **SCC-001 (recibido 14/11/2026):** Se verifico en pantalla el nuevo campo **Ubicacion en Estante/Pasillo (`HU-11`)** implementado en +4 horas dentro de la holgura del Sprint 3, sin costo adicional ni retraso en la Ruta Critica.
   - **SCC-002 (`HU-14`):** El gerente consulto por facturacion electronica SUNAT y cobros con tarjeta; se ratifico que quedan fuera de la v1.0 para proteger la entrega del 16/12/2026 y el costo fijo de S/ 700.00, registrandose como prioridad de Fase 2.

### Acuerdos
- Aprobar el cierre de la **Version Alpha integrada (`v0.9.0-alpha`, Hito 3: 21/11/2026)** y autorizar el inicio de las pruebas integrales QA y usabilidad (Fase 4).

---

## Reunion N. 04 (ACTA-R04) - Presentacion Previa de la Interfaz Final y Validacion Pre-Lanzamiento

- **Fecha y hora:** 06 de diciembre de 2026, 18:30 - 19:50 hrs.
- **Lugar / Medio:** Videollamada por Google Meet con demostracion en vivo del sistema en `http://localhost:3005`.
- **Asistentes:** Sr. Alfredo Chacon Quispe (Patrocinador), Cristian Edward Carrizales Luna (Jefe de Proyecto / Presentador), Leydi Susan Mamani Delgado (Analista / QA), Personal de Almacen (observadores invitados).

### Agenda y Procesos Revisados en Vivo
1. **Recorrido de interfaz completa previo al Go-Live:** Se presento el estado final del sistema tras cerrar los 11 defectos de la Fase 4 (`Hito 4`) y cargar la plantilla depurada de 30 cables automotrices y de metraje (`HU-13`).
2. **Validacion de pantallas clave en sesion compartida:**
   - *Panel General:* Verificacion de KPIs en vivo (29 cables activos, 7 alertas de stock minimo, valorizacion de S/ 19,944.00 y ultimos movimientos del Kardex).
   - *Inventario de Cables:* Comprobacion de filtros combinados en una sola fila (marca `Hyundai`, estado `Solo Activos`), respuesta en `~5 ms`, columna de ubicacion (`Pasillo A / B / C` y `Zona Bobinas`) y botones rapidos `+ Ent.` / `- Sal.` en 2 clics.
   - *Formulario de 12 datos tecnicos:* Revision ordenada de los campos `1. Codigo` a `12. Estado` y validacion de duplicados.
   - *Perfil Operador vs Administrador:* Comprobacion de que el perfil Operador solo visualiza Panel General, Inventario, Movimientos y Alertas, manteniendo ocultos Reportes y Administracion.
3. **Revision de persistencia de datos y despliegue:** Se explico al cliente el guardado permanente en la base de datos SQLite (`database/inventario_forza.db`), las copias de seguridad automaticas diarias descargables (`.db`) y la disponibilidad del proyecto tanto en servidor local (`iniciar_sistema.bat`, puerto `3005`) como preparado para despliegue en nube (`render.yaml` / `Dockerfile`).

### Ajustes Menores Acordados Antes de Capacitacion
| N. | Ajuste Solicitado en Reunion del 06/12/2026 | Responsable | Fecha de Cierre | Estado |
| :-: | :--- | :--- | :---: | :---: |
| 1 | Fijar el puerto local `3005` en `iniciar_sistema.bat` para evitar conflictos con otras aplicaciones del equipo. | Cristian Carrizales | 07/12/2026 | Cumplido |
| 2 | Entregar un Manual de Usuario ilustrado paso a paso con capturas de cada pantalla para dejar en mostrador. | Cristian Carrizales / Leydi Mamani | 08/12/2026 | Cumplido |
| 3 | Mantener los reportes exportables en formato CSV compatible directo con Microsoft Excel en espanol (UTF-8 BOM). | Cristian Carrizales | 07/12/2026 | Cumplido |

### Resolucion de la Reunion
El **Sr. Alfredo Chacon Quispe** aprobo la interfaz y las funcionalidades presentadas, otorgando conformidad para ejecutar las jornadas presenciales de capacitacion del **07 al 09 de diciembre de 2026**, el lanzamiento oficial en produccion el **08 de diciembre de 2026 (Hito 5)** y el cierre formal anticipado el **10 de diciembre de 2026 (Hito 6)**.

---

## Conformidad de Actas de Reunion

| Responsable | Cargo / Rol | Firma | Fecha |
| :--- | :--- | :---: | :---: |
| Cristian Edward Carrizales Luna | Jefe de Proyecto (en representacion del Equipo) | ____________________ | 06/12/2026 |
| Sr. Alfredo Chacon Quispe | Patrocinador / Gerente Propietario - Solo Cables Forza | ____________________ | 06/12/2026 |