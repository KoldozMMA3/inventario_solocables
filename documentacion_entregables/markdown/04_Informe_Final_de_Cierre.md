# Informe Final de Cierre del Proyecto

**Empresa Cliente:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Patrocinador / Cliente:** Sr. Alfredo Chacon Quispe (Gerente Propietario)  
**Equipo Ejecutor:** Cristian Edward Carrizales Luna (Jefe de Proyecto / Desarrollador / Auditor) y Leydi Susan Mamani Delgado (Analista / Desarrolladora)  
**Docente Evaluador:** Prof. Carlos Munoz Unda - Universidad La Salle (Facultad de Ingenieria y Software)  
**Fecha de cierre real:** 10 de diciembre de 2026 (cierre anticipado; linea base: 10/12/2026)  
**Version:** 1.0 Definitiva

---

## 1. Resumen Ejecutivo

El proyecto **Sistema de Gestion de Stock e Inventario de Cables** para **Solo Cables Forza** concluyo formalmente de manera anticipada el **10 de diciembre de 2026** (6 dias calendario antes de la fecha limite del `10/12/2026`), cumpliendo el 100% del alcance comprometido en el Acta de Constitucion v2.0 en **101 dias calendario** ejecutados (`01/09/2026` al `10/12/2026`, frente a 107 planificados) y respetando el presupuesto fijo aprobado de **S/ 700.00**.

El sistema web se encuentra transferido, cargado con el catalogo real depurado de cables automotrices y de metraje, con el personal de tienda capacitado y operando diariamente sin errores de conteo ni dependencia de cuadernos manuales.

### Indicadores Clave de Cierre

| Dimension de Gestion | Linea Base Aprobada | Resultado Real al Cierre | Variacion | Estado Final |
| :--- | :--- | :--- | :---: | :---: |
| Alcance funcional | 3 modulos, 8 RF, 4 RNF, 13 HU (52 SP) | 3 modulos, 8 RF, 4 RNF, 13 HU (52 SP) + SCC-001 | 100% completado | Cumplido |
| Cronograma (EDT / CPM) | 107 dias (`01/09/2026` - `10/12/2026`, 6 hitos) | 101 dias (`01/09/2026` - `10/12/2026`, 6 hitos) | 6 dias de adelanto, `SPI = 1.00` | Adelantado |
| Presupuesto contractual | S/ 700.00 (costo fijo) | S/ 700.00 facturados al cliente | `CV = S/ 0.00`, `CPI = 1.00` | En presupuesto |
| Esfuerzo interno equivalente | S/ 700.00 | S/ 732.00 (+S/ 32 por retrabajo HU-06 absorbido) | `-S/ 32.00`, `CPI int. = 0.96` | Absorbido |
| Calidad (QA) | 0 errores criticos, < 3 clics, < 2 s | 9/9 pruebas automatizadas, 11/11 bugs cerrados, `1.36 ms` | Supera meta | Sobresaliente |
| Satisfaccion del cliente | Aceptacion formal de hitos y uso real | Acta de Transferencia y Cierre firmada; 0% desfase fisico | 100% conformidad | Aceptado |

---

## 2. Estadisticas y Analisis de Desempeno del Proyecto

### 2.1 Desempeno Agil por Sprint (Velocidad y Cumplimiento)

![Avance de Story Points por Sprint](../graficas/grafica_story_points.svg)

| Sprint | Periodo | Historias de Usuario | SP Planificados | SP Completados | Cumplimiento | Incidencias / Acciones |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| Sprint 1 | 12/10 - 25/10/2026 | HU-01, HU-02, HU-03, HU-04 | 16 | 16 | 100% | Sin desviaciones; entrega completa del Modulo de Inventario |
| Sprint 2 | 26/10 - 08/11/2026 | HU-05, HU-06, HU-07 | 13 | 13 | 100% | Retraso de 3.6 dias en HU-06 (unidades metro/bobina); resuelto con Pair Programming y DoR |
| Sprint 3 | 09/11 - 20/11/2026 | HU-08, HU-09, HU-10, HU-11 (`SCC-001`) | 15 | 15 | 100% | Se absorbio `SCC-001` (+4 h en holgura) sin alterar Hito 3 (`21/11/2026`) |
| Sprint 4 | 22/11 - 08/12/2026 | HU-12 (QA), HU-13 (Carga y Backups) | 8 | 8 | 100% | 11 defectos resueltos, 30 cables cargados y capacitacion completada |
| **Total v1** | **12/10 - 08/12/2026** | **13 Historias de Usuario** | **52** | **52** | **100%** | **HU-14 (SUNAT/pagos) diferida a Fase 2** |

### 2.2 Gestion del Valor Ganado (EVM) y Cumplimiento Financiero

![Curva S - Gestion del Valor Ganado](../graficas/grafica_evm_curva_s.svg)

| Punto de Control | Fecha | PV (S/) | EV (S/) | AC Contrato (S/) | AC Interno (S/) | SPI (`EV/PV`) | CPI Contrato (`EV/AC`) | CPI Interno | Situacion |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Inicio | 01/09/2026 | 0.00 | 0.00 | 0.00 | 0.00 | - | - | - | Arranque |
| Hito 1 (Analisis) | 21/09/2026 | 100.00 | 100.00 | 100.00 | 100.00 | 1.00 | 1.00 | 1.00 | En linea base |
| Hito 2 (Diseno) | 07/10/2026 | 200.00 | 200.00 | 200.00 | 200.00 | 1.00 | 1.00 | 1.00 | En linea base |
| Corte Sprint 2 | 05/11/2026 | 380.00 | 358.00 | 380.00 | 390.00 | 0.94 | 0.94 | 0.92 | Desvio temporal HU-06 |
| Hito 3 (Alpha) | 21/11/2026 | 500.00 | 500.00 | 500.00 | 532.00 | 1.00 | 1.00 | 0.94 | Recuperacion de plazo |
| Hito 4 (QA) | 01/12/2026 | 580.00 | 580.00 | 580.00 | 612.00 | 1.00 | 1.00 | 0.95 | En plazo |
| Hito 5 (Go-Live) | 08/12/2026 (Plan 11/12) | 660.00 | 660.00 | 660.00 | 692.00 | 1.00 | 1.00 | 0.95 | En produccion |
| **Hito 6 (Cierre)** | **10/12/2026 (Plan 16/12)** | **700.00** | **700.00** | **700.00** | **732.00** | **1.00** | **1.00** | **0.96** | **Cierre conforme** |

El desfase puntual del Sprint 2 (`SPI = 0.94`, `CPI interno = 0.92`) derivado de la reescritura de `HU-06` fue corregido antes del Hito 3 mediante bloques diarios de 90 minutos y Pair Programming. El esfuerzo interno adicional de `S/ 32.00` fue asumido integramente por el equipo conforme al contrato a **costo fijo (S/ 700.00)**, sin trasladar cargos al cliente.

### 2.3 Impacto Operativo Medido: Antes vs Despues

![Impacto Operativo Antes vs Despues](../graficas/grafica_antes_despues.svg)

| Indicador Operativo en Solo Cables Forza | Situacion Inicial (Manual) | Situacion Final (Sistema v1.0) | Mejora Lograda |
| :--- | :---: | :---: | :---: |
| Tiempo promedio de consulta de stock en mostrador | ~180 segundos (3 min) | 1.2 segundos (API: `1.36 ms`) | Reduccion del `99.3%` |
| Errores de conteo o saldos desfasados por quincena | 6 a 8 errores | 0 errores verificados en auditoria | Reduccion del `100%` |
| Pasos para registrar una entrada o salida | Busqueda + anotacion + suma manual | 2 clics desde inventario | Cumple meta `<= 3 clics` |
| Identificacion de cables por reponer | Revision manual al agotarse | Alerta roja instantanea y reporte CSV | Anticipacion oportuna |
| Respaldo ante perdida de registros | Cuaderno fisico unico | Copia automatica diaria `.db` descargable | Continuidad asegurada |

### 2.4 Resumen de Calidad y Cierre de Defectos

![Resumen de Pruebas QA y Defectos](../graficas/grafica_pruebas_qa.svg)

- **Suite automatizada (`npm test`):** 9 de 9 casos aprobados (`100%`).
- **Defectos gestionados en Fase 4 y Sprints:** 11 detectados (2 criticos, 4 medios, 5 menores), 11 resueltos y verificados (`100%`).

---

## 3. Control Integrado de Cambios y Cierre de Riesgos

### 3.1 Registro de Solicitudes de Cambio (PMBOK Proceso 6)

| Codigo | Fecha | Solicitante | Descripcion | Impacto Evaluado | Resolucion |
| :---: | :---: | :--- | :--- | :--- | :---: |
| SCC-001 | 14/11/2026 | Sr. Alfredo Chacon | Agregar campo "Ubicacion en estante/pasillo" en ficha de cable (`HU-11`) | +4 horas en holgura del Sprint 3; 0 dias en Ruta Critica; S/ 0.00 | **Aprobado e implementado** |
| SCC-002 | 18/11/2026 | Sr. Alfredo Chacon | Evaluar emision de boletas SUNAT y cobros con tarjeta (`HU-14`) | Excede alcance aprobado, cronograma y presupuesto fijo | **Diferido a Fase 2** |

### 3.2 Estado Final de la Matriz de Riesgos

| ID | Riesgo | Ocurrio | Resultado de la Estrategia de Mitigacion | Estado |
| :-: | :--- | :---: | :--- | :---: |
| R01 | Solicitudes fuera de alcance | Si (parcial) | Controlado mediante exclusiones firmadas y diferimiento formal de `HU-14` a Fase 2 | Cerrado |
| R02 | Baja adaptacion del personal | No | Mitigado con interfaz de 2 clics y 3 sesiones practicas en mostrador (`100%` adopcion) | Cerrado |
| R03 | Cruce con evaluaciones universitarias | Si (Sprint 2) | Mitigado con bloques diarios de 90 min y seguimiento diario en ClickUp; sin retraso final | Cerrado |
| R04 | Errores de calculo de stock | Si (HU-06) | Corregido con `units.js`, transacciones atomicas `BEGIN IMMEDIATE` y bloqueo de negativos | Cerrado |
| R05 | Caida de servidor o perdida de datos | No | Respaldo automatico diario con `wal_checkpoint` y descarga manual en panel administrativo | Cerrado |
| R06 | Acceso no autorizado o borrado | No | Autenticacion `scrypt`, roles `ADMIN`/`OPERADOR`, middleware 403 y baja logica sin borrado | Cerrado |
| R07 | Datos inconsistentes en carga inicial | No | Plantilla CSV estandarizada con 30 cables depurados y validador `dry-run` previo | Cerrado |

---

## 4. Conclusiones

1. **Cumplimiento integral del proyecto:** Se cumplieron los 4 objetivos especificos del Acta de Constitucion, entregando un sistema web modular y operativo que resuelve el desfase de inventarios y los tiempos de busqueda de Solo Cables Forza dentro del plazo (107 dias) y del presupuesto fijo aprobado (S/ 700.00).
2. **Eficacia del enfoque de gestion hibrido:** Combinar la estructura formal del PMBOK (EDT, Ruta Critica, EVM y Control Integrado de Cambios) con la ejecucion iterativa de Scrum permitio absorber la solicitud `SCC-001` y superar el incidente tecnico de `HU-06` sin afectar la fecha de entrega.
3. **Valor operativo comprobado:** La auditoria fisica del 10/12/2026 demostro un 0% de desfase entre el estante real y el sistema, reduciendo los tiempos de consulta en mostrador de 3 minutos a menos de 2 segundos y brindando alertas tempranas para la reposicion de cables criticos.
4. **Calidad y seguridad verificadas:** La arquitectura en capas, las transacciones atomicas de SQLite, la separacion estricta de roles y las copias de seguridad automatizadas aseguran una base estable y mantenible para el crecimiento del negocio.

---

## 5. Recomendaciones para el Cliente y Fase 2

1. **Mantener la disciplina de registro diario:** Registrar cada ingreso de proveedor y cada venta o consumo del taller en el momento en que ocurre, evitando volver a anotaciones paralelas en cuaderno.
2. **Respaldo externo semanal:** Descargar semanalmente el archivo `.db` desde *Administracion -> Copias de Seguridad* y conservar una copia en Google Drive o una unidad USB externa.
3. **Revision mensual de umbrales minimos:** Ajustar el campo `stock_minimo` de los cables de mayor rotacion (Toyota Hilux, Nissan Frontier y bobinas 12/14 AWG) segun la demanda estacional.
4. **Hoja de ruta sugerida para Fase 2:**
   - Integracion de comprobantes electronicos (boletas y facturas SUNAT) y control de pagos (`HU-14`).
   - Modulo de proveedores y ordenes de compra automaticas generadas desde el reporte de reposicion.
   - Etiquetado con codigos de barras o QR en estantes para agilizar inventarios fisicos.

---

## 6. Presentacion y Aceptacion del Informe Final

| Participante | Rol | Firma | Fecha |
| :--- | :--- | :---: | :---: |
| Cristian Edward Carrizales Luna | Jefe de Proyecto | ____________________ | 10/12/2026 |
| Sr. Alfredo Chacon Quispe | Patrocinador / Gerente Propietario - Solo Cables Forza | ____________________ | 10/12/2026 |