# Bitacora de Ejecucion, Seguimiento de Sprints y Control Integrado de Cambios

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Procesos PMBOK:** Dirigir y Gestionar el Trabajo (Proceso 3), Monitorear y Controlar el Trabajo (Proceso 5) y Control Integrado de Cambios (Proceso 6)  
**Periodo cubierto:** 08 de octubre de 2026 al 10 de diciembre de 2026  
**Autores:** Cristian Edward Carrizales Luna (Scrum Master / Jefe de Proyecto), Leydi Susan Mamani Delgado (Desarrolladora)

---

## 1. Registro Consolidado de Sprints (Scrum + ClickUp + GitHub)

Durante la fase de construccion, pruebas e implementacion se aplico Scrum con cadencia de dos semanas, seguimiento diario en ClickUp y control de versiones en GitHub con ramas `main`, `develop` y `feature/*`.

### Sprint 1: Modulo de Inventario (`12/10/2026` - `25/10/2026`)
- **Meta del Sprint:** Implementar el catalogo digital de cables con consulta en tiempo real, busqueda rapida y alertas visuales de stock minimo.
- **Historias completadas:** `HU-01` (5 SP), `HU-02` (3 SP), `HU-03` (3 SP), `HU-04` (5 SP) -> **16 / 16 SP (100%)**.
- **Rama integrada:** `feature/sprint1-inventario` -> `develop`.
- **Acta resumida de Sprint Review (`25/10/2026`):** Demostracion presencial al Sr. Alfredo Chacon Quispe. El cliente aprobo el registro de fichas, el filtrado por marca/calibre y el resaltado en rojo para stock minimo.

### Sprint 2: Modulo de Movimientos / Kardex (`26/10/2026` - `08/11/2026`)
- **Meta del Sprint:** Controlar entradas y salidas de mercaderia con actualizacion atomica, bloqueo de saldos negativos e historial cronologico inmutable.
- **Historias completadas:** `HU-05` (5 SP), `HU-06` (5 SP), `HU-07` (3 SP) -> **13 / 13 SP (100%)**.
- **Rama integrada:** `feature/sprint2-movimientos` -> `develop`.
- **Incidencia y Retrospectiva (`08/11/2026`):**
  - *Problema detectado:* Retraso de 3.6 dias y sobrecosto interno de S/ 32 en `HU-06` debido a que la logica de descuento tuvo que reescribirse dos veces al retirar metros sueltos desde bobinas completas. Adicionalmente se cruzo la semana de evaluaciones parciales (`R03`).
  - *Analisis 5 Porques:* Se detecto que no existia una Definition of Ready (DoR) que exigiera validar casos reales de unidades antes de programar.
  - *Acuerdos Start / Stop / Continue:* Empezar a aplicar DoR, validar con datos reales y trabajar en bloques fijos de 90 minutos; dejar de acumular Pull Requests al ultimo dia; mantener Pair Programming en modulos criticos y revision cruzada.
  - *Evaluacion de la retrospectiva:* `ROTI = 5/5`.

### Sprint 3: Modulo de Administracion, Reportes y Cambio SCC-001 (`09/11/2026` - `20/11/2026`)
- **Meta del Sprint:** Proteger el sistema con credenciales y roles, habilitar edicion/baja logica, generar reportes basicos e incorporar el cambio aprobado `SCC-001`.
- **Historias completadas:** `HU-08` (5 SP), `HU-09` (5 SP), `HU-10` (3 SP), `HU-11` (2 SP - `SCC-001`) -> **15 / 15 SP (100%)**.
- **Ramas integradas:** `feature/sprint3-administracion` y `feature/scc-001-ubicacion` -> `develop` -> etiqueta `v0.9.0-alpha` (`Hito 3: 21/11/2026`).
- **Acta resumida de Sprint Review (`20/11/2026`):** El Sr. Alfredo Chacon valido el acceso separado para Operador y Administrador, la exportacion de reportes y la nueva columna de ubicacion fisica en estante/pasillo.

### Sprint 4: Pruebas Integrales QA, Carga Inicial y Go-Live (`22/11/2026` - `08/12/2026`)
- **Meta del Sprint:** Ejecutar pruebas integrales de calidad y usabilidad, depurar el catalogo real en CSV, activar respaldos automaticos y capacitar al personal.
- **Historias completadas:** `HU-12` (3 SP), `HU-13` (5 SP) -> **8 / 8 SP (100%)**.
- **Ramas integradas:** `feature/sprint4-qa-pruebas` (`Hito 4: 01/12/2026`) y `feature/sprint4-despliegue-backups` -> fusion a `main` y etiqueta `v1.0.0` (`Hito 5: 08/12/2026`, adelanto de 3 dias).

---

## 2. Registro de Control Integrado de Cambios (PMBOK Proceso 6)

| Codigo | Fecha | Solicitante | Descripcion del Cambio | Impacto Alcance / Tiempo / Costo | Decision del Comite | Estado |
| :---: | :---: | :--- | :--- | :--- | :---: | :---: |
| **SCC-001** | 14/11/2026 | Sr. Alfredo Chacon Quispe | Incluir campo "Ubicacion en estante/pasillo" en ficha de cable, tabla de inventario y alertas (`HU-11`). | Alcance: menor (1 campo + migracion SQL). Tiempo: +4 horas absorbidas en holgura del Sprint 3 (0 dias en Ruta Critica). Costo: S/ 0.00. | **APROBADO** | Implementado y verificado |
| **SCC-002** | 18/11/2026 | Sr. Alfredo Chacon Quispe | Incorporar emision de boletas electronicas SUNAT y cobro con tarjeta/POS dentro del mismo sistema (`HU-14`). | Alcance: mayor (excede exclusiones del Acta). Tiempo: +30 dias estimados. Costo: supera presupuesto fijo de S/ 700.00. | **DIFERIDO A FASE 2** | Registrado en Backlog Fase 2 |

---

## 3. Criterios de Verificacion (DoR y DoD Aplicados)

- **Definition of Ready (DoR - desde Sprint 3):** Historia priorizada en ClickUp, criterios de aceptacion revisados con el cliente y casos de datos reales validados antes de codificar.
- **Definition of Done (DoD):** Codigo integrado via Pull Request en `develop`, pruebas automatizadas en verde sin errores criticos, flujo operativo en maximo 3 clics y validacion funcional del Product Owner.

---

## 4. Conformidad de Seguimiento

| Responsable | Rol | Firma | Fecha |
| :--- | :--- | :---: | :---: |
| Cristian Edward Carrizales Luna | Jefe de Proyecto / Scrum Master | ____________________ | 10/12/2026 |
