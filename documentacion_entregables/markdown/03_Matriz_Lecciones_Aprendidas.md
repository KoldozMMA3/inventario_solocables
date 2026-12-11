# Matriz de Lecciones Aprendidas (Conciliada con Equipo y Validada por Sponsor)

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Proceso PMBOK:** Gestionar el Conocimiento del Proyecto y Cerrar el Proyecto  
**Fecha de conciliacion y validacion:** 10 de diciembre de 2026  
**Participantes:** Cristian Edward Carrizales Luna (Jefe de Proyecto), Leydi Susan Mamani Delgado (Analista/Desarrolladora), Sr. Alfredo Chacon Quispe (Patrocinador / Product Owner)

---

## 1. Objetivo

Documentar las experiencias tecnicas y de gestion obtenidas durante los 101 dias calendario ejecutados del proyecto (`01/09/2026` al `10/12/2026`, frente a los 107 dias de linea base hasta `16/12/2026`), identificando causas raiz, acciones aplicadas y practicas replicables para la futura Fase 2 del sistema y nuevos proyectos de ingenieria de software.

---

## 2. Matriz Consolidada de Lecciones Aprendidas

| ID | Fase / Sprint | Area de Conocimiento | Situacion o Evento Ocurrido | Causa Raiz Identificada | Impacto en el Proyecto | Accion Aplicada / Buena Practica | Recomendacion para Futuros Proyectos |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LA-01 | Sprint 2 (`HU-06`) | Calidad / Requisitos | La logica de descuento de stock tuvo que reescribirse dos veces al fallar retiros de metros sueltos frente a bobinas completas. | No existia una Definition of Ready (DoR) que obligara a validar casos reales de unidades del almacen antes de codificar (analisis de los 5 Porques). | Retraso temporal de 3.6 dias en Sprint 2 y sobrecosto interno de esfuerzo de S/ 32 (absorbido por el equipo). | Se formalizo la DoR, se creo la regla estandarizada en `units.js` y se aplico Pair Programming con pruebas automatizadas (`CP-06`). | Exigir ejemplos numericos reales firmados por el cliente antes de iniciar cualquier historia de calculo critico. |
| LA-02 | Sprint 2 (`R03`) | Cronograma / Recursos | Reduccion temporal de horas disponibles durante la semana de evaluaciones parciales universitarias. | Falta de reserva explicita de bloques diarios fijos en la planificacion de tareas del Sprint 2. | Riesgo alto de afectar la Ruta Critica antes del Hito 3. | Se establecieron bloques diarios de 90 minutos enfocados, seguimiento diario en ClickUp y priorizacion de historias Must Have. | Mapear feriados y calendarios academicos/laborales en el cronograma base antes de asignar capacidad de Sprint. |
| LA-03 | Sprint 3 (`SCC-001`) | Integracion / Cambios | El cliente solicito agregar el campo "Ubicacion en estante/pasillo" (`14/11/2026`) cuando ya estaba cerrada la linea base. | Necesidad operativa detectada por el gerente al ver la demo del Sprint 2 en mostrador. | Cambio menor (+4 horas dentro de holgura del Sprint 3, 0 dias de retraso y S/ 0.00 adicionales). | Se aplico formalmente el Formato de Control de Cambios (`SCC-001`), se documento la migracion `001_scc001_ubicacion.sql` y se entrego `HU-11`. | Canalizar todo ajuste posterior al Hito 1 a traves de un formato de impacto en alcance, tiempo y costo antes de programar. |
| LA-04 | Analisis y Sprint 3 (`R01`) | Alcance | Durante reuniones de revision surgio el interes por emitir boletas SUNAT y cobrar con tarjeta (`HU-14`). | Expectativa natural del negocio de centralizar ventas e inventario en una sola pantalla. | Sin control habria generado corrupcion del alcance, superando el presupuesto de S/ 700.00 y la fecha del 16/12/2026. | Se respaldaron las exclusiones firmadas en el Enunciado del Alcance y se registro `HU-14` en el backlog de Fase 2. | Dejar por escrito desde el Acta que queda fuera de la v1.0 y ofrecer un roadmap claro de Fase 2 al cliente. |
| LA-05 | Diseno y Fase 4 (`R02`) | Usabilidad / Interesados | Temor inicial del personal de almacen a demorar mas atendiendo en mostrador frente a su cuaderno habitual. | Habito consolidado durante 6 anos de registro manual y baja experiencia con sistemas web. | Posible resistencia al cambio o doble registro en papel. | Se diseno un flujo de 2 clics (`+ Ent.` / `- Sal.` en fila), colores serios con alerta roja evidente y 3 sesiones practicas en tienda. | Involucrar a los usuarios operativos desde los prototipos y medir el numero de clics en pruebas reales de campo. |
| LA-06 | Sprints 1-3 | Calidad / Codigo | Acumulacion inicial de revisiones de codigo hacia el final del Sprint 1. | No se habia fijado una regla de integracion continua por funcionalidad pequena. | Revisiones extensas el ultimo dia del Sprint con mayor riesgo de conflictos. | En retrospectiva se acordo dejar de acumular Pull Requests al cierre y realizar revisiones cruzadas pequenas en `develop`. | Definir un tamano maximo por rama `feature/*` y revisar cada Pull Request en menos de 24 horas. |
| LA-07 | Fase 5 (`R07`) | Calidad de Datos | Los cuadernos fisicos contenian codigos repetidos y descripciones heterogeneas para cables similares. | Ausencia de una codificacion estandarizada previa en el negocio. | Riesgo de duplicar productos o cargar saldos erroneos al iniciar produccion. | Se entrego una plantilla CSV estandarizada (`SCF-XXX-000`) y se incorporo un boton de simulacro (`Validar sin Guardar`) antes de importar. | Incluir siempre una herramienta de validacion previa (`dry-run`) antes de ejecutar cargas masivas de datos reales. |
| LA-08 | Fase 5 (`R05`) | Infraestructura / Riesgos | Necesidad de asegurar que el gerente pueda conservar copias locales sin conocimientos de base de datos. | Riesgo de perdida de registros ante fallas electricas o contingencias del equipo. | Mayor seguridad operativa y autonomia del cliente tras el cierre. | Se implemento respaldo automatico diario con `wal_checkpoint(TRUNCATE)` y descarga directa del archivo `.db` con un clic. | Disenar los mecanismos de respaldo para que el propio usuario administrador pueda ejecutarlos y verificarlos desde la interfaz. |
| LA-09 | Todo el Ciclo | Comunicaciones | Las revisiones quincenales con software funcionando aceleraron la aprobacion de los hitos. | El cliente comprende mejor una pantalla real que documentos extensos en texto plano. | Cero retrabajos mayores en los modulos de Inventario y Reportes. | Se mantuvieron demostraciones practicas al cierre de cada Sprint y comunicacion agil diaria entre desarrolladores. | Priorizar entregas incrementales navegables en cada reunion con el patrocinador. |
| LA-10 | Todo el Ciclo | Integracion | El enfoque hibrido (EDT/CPM/EVM para control formal + Scrum/ClickUp para construccion) dio orden y flexibilidad. | El proyecto tenia fecha limite y presupuesto fijo (S/ 700), pero requisitos operativos que requerian ajuste fino. | Cumplimiento del 100% de los 6 hitos y 52/52 Story Points, con valoracion ROTI de 5/5 en retrospectiva. | Se mantuvieron sincronizados los documentos formales del expediente con el tablero ClickUp y los commits de GitHub. | Replicar el esquema hibrido en proyectos pequenos a costo fijo donde se requiera trazabilidad formal y agilidad de entrega. |

---

## 3. Constancia de Conciliacion del Equipo y Validacion del Patrocinador

En sesion de cierre realizada el **10 de diciembre de 2026**, el equipo de desarrollo concilio las 10 lecciones aprendidas documentadas en esta matriz y las presento al **Sr. Alfredo Chacon Quispe** (Patrocinador), quien valido su contenido, destaco la utilidad practica de las mejoras aplicadas tras el Sprint 2 (`LA-01`) y el control ordenado del cambio de ubicaciones (`LA-03`), y autorizo su incorporacion al expediente de cierre como base para la futura Fase 2.

**Observacion del Patrocinador:**  
*"El ajuste de las medidas entre metros sueltos y bobinas completas y haber agregado la ubicacion en estante fueron clave para que el personal use el sistema todos los dias sin confusiones. Queda pendiente evaluar la facturacion electronica para una segunda etapa."*

| Participante | Rol | Firma de Conciliacion / Validacion | Fecha |
| :--- | :--- | :---: | :---: |
| Cristian Edward Carrizales Luna | Jefe de Proyecto / Scrum Master | ____________________ | 10/12/2026 |
| Sr. Alfredo Chacon Quispe | Patrocinador / Gerente Propietario - Solo Cables Forza | ____________________ | 10/12/2026 |