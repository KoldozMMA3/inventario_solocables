# Acta de Transferencia del Sistema, Capacitacion y Aceptacion Operativa

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Entregable:** Hito 5 (Puesta en Produccion y Transferencia) y Evidencia de Uso Real (`EDT 5.2, 5.3, 5.4 y 6.1`)  
**Fecha de transferencia (Go-Live):** 08 de diciembre de 2026 (adelanto de 3 dias frente a linea base 11/12/2026)  
**Fecha de validacion de uso real:** 10 de diciembre de 2026  
**Autores:** Cristian Edward Carrizales Luna, Leydi Susan Mamani Delgado

---

## 1. Objeto de la Transferencia

Mediante la presente acta se deja constancia formal de la **transferencia tecnica y operativa** del Sistema de Gestion de Stock e Inventario de Cables (v1.0) al propietario y personal operativo de **Solo Cables Forza**, acreditando su puesta en marcha, la carga inicial depurada del catalogo real, la capacitacion practica en mostrador y la evidencia de utilizacion y aceptacion del sistema en condiciones reales de trabajo.

---

## 2. Activos y Componentes Transferidos al Cliente

| N. | Activo Transferido | Descripcion / Ubicacion | Responsable Receptor | Estado |
| :-: | :--- | :--- | :--- | :---: |
| 1 | Aplicacion Web v1.0 | Sistema operativo con modulos de Inventario, Movimientos (Kardex), Alertas, Reportes y Administracion | Sr. Alfredo Chacon Quispe | Entregado |
| 2 | Repositorio de Codigo Fuente | GitHub: `https://github.com/KoldozMMA3/inventario_solocables` (ramas `main`, `develop`, etiqueta `v1.0.0`) | Sr. Alfredo Chacon Quispe | Entregado |
| 3 | Base de Datos Inicial Cargada | `database/inventario_forza.db` con 8 categorias y 30 cables depurados (29 activos + 1 baja logica historica) | Sr. Alfredo Chacon Quispe | Verificado |
| 4 | Credenciales Administrativas | Cuenta titular `achacon` (perfil `ADMIN`) y cuenta operativa `operador` (perfil `OPERADOR`) | Sr. Alfredo Chacon Quispe | Entregado |
| 5 | Esquema de Copias de Seguridad | Respaldo automatico diario programado + descarga manual en `backups/` (primer respaldo verificado: `96.0 KB`) | Sr. Alfredo Chacon Quispe | Activo |
| 6 | Manual de Usuario y Operacion | Guia practica para operador de almacen y administrador (`07_Manual_de_Usuario_y_Operacion`) | Personal de Almacen / Gerente | Entregado |
| 7 | Plantilla de Carga Depurada | `data/plantilla_catalogo_forza.csv` validada sin duplicados ni inconsistencias de unidades | Personal de Almacen | Entregado |

---

## 3. Registro de Capacitacion Presencial en Tienda (`EDT 5.3`)

Las jornadas de capacitacion practica se realizaron en el local de **Solo Cables Forza** (Arequipa) del **08 al 10 de diciembre de 2026**, dirigidas por Leydi Susan Mamani Delgado y Cristian Edward Carrizales Luna.

### 3.1 Programa Ejecutado

| Sesion | Fecha | Duracion | Temas Practicados en Pantalla | Participantes |
| :---: | :---: | :---: | :--- | :--- |
| Sesion 1 | 07/12/2026 | 1.5 horas | Ingreso seguro, busqueda rapida de cables (< 2 s), lectura de ubicaciones en estante (`SCC-001`) y registro de fichas tecnicas de 12 datos | Sr. Alfredo Chacon, Personal de Almacen (2 operadores) |
| Sesion 2 | 08/12/2026 | 1.5 horas | Registro de entradas y salidas en 2 clics, retiro de metros sueltos desde bobinas/rollos, bloqueo de saldos negativos e interpretacion de alertas rojas | Sr. Alfredo Chacon, Personal de Almacen (2 operadores) |
| Sesion 3 | 09/12/2026 | 1.5 horas | Gestion exclusiva de Administrador: edicion de stock minimo, baja logica, emision y exportacion de reportes a Excel, creacion de usuarios y descarga de respaldos `.db` | Sr. Alfredo Chacon Quispe |

### 3.2 Evaluacion Practica de Adopcion (Mitigacion de Riesgo R02)

| Participante | Rol Operativo | Consulta en < 2 s | Entrada/Salida <= 3 clics | Manejo de Alertas / Reportes | Asistencia y Conformidad |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Sr. Alfredo Chacon Quispe | Gerente Propietario (Admin) | Aprobado (1.1 s) | Aprobado (2 clics) | Aprobado (Reportes y Backup) | Conforme |
| Luis Fernando Quispe Condori | Encargado de Mostrador (Operador) | Aprobado (1.3 s) | Aprobado (2 clics) | Aprobado (Alertas rojas) | Conforme |
| Jorge Mamani Vilca | Auxiliar de Almacen y Taller (Operador) | Aprobado (1.2 s) | Aprobado (2 clics) | Aprobado (Retiro por metros) | Conforme |

---

## 4. Evidencia de Utilizacion Real y Validacion de Saldos (`EDT 6.1`)

Tras la puesta en marcha oficial (Hito 5: `08/12/2026`), el equipo realizo el acompanamiento operativo en tienda entre el **08 y el 10 de diciembre de 2026**, verificando la operacion continua del personal sin depender de los cuadernos fisicos.

### 4.1 Resumen de Operaciones Registradas en el Periodo de Monitoreo
- **Catalogo activo operado:** 29 cables activos distribuidos en 8 categorias automotrices y de metraje, valorizados en **S/ 19,944.00**.
- **Operaciones auditadas en Kardex:** 16 movimientos registrados y trazados (5 entradas de proveedor y 11 salidas de mostrador/taller), incluyendo 4 operaciones con conversion automatica de metros sueltos sobre bobinas y rollos.
- **Alertas atendidas oportunamente:** 7 cables identificados automaticamente en rojo (`SCF-ACE-002`, `SCF-ACE-005`, `SCF-ELC-002`, `SCF-EMB-003`, `SCF-FRN-003`, `SCF-PIO-003`, `SCF-SEL-002`), permitiendo emitir la lista de reposicion en menos de 1 minuto.
- **Incidentes criticos reportados:** Ninguno (`0` caidas de servidor, `0` errores de calculo de stock).

### 4.2 Auditoria de Contraste: Conteo Fisico en Estante vs Saldo en Sistema (10/12/2026)

| Codigo | Cable Verificado | Ubicacion Fisica (`SCC-001`) | Saldo Sistema | Conteo Fisico | Diferencia | Estado |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `SCF-ACE-001` | Cable acelerador Toyota Hilux 2.5/3.0 | Pasillo A - Estante 01 - N1 | 28 UNIDAD | 28 UNIDAD | 0 | Exacto |
| `SCF-ACE-002` | Cable acelerador Toyota Yaris 1.3/1.5 | Pasillo A - Estante 01 - N1 | 1 UNIDAD | 1 UNIDAD | 0 | Exacto (Alerta) |
| `SCF-EMB-003` | Cable embrague Hyundai Accent 1.5 | Pasillo A - Estante 03 - N2 | 3 UNIDAD | 3 UNIDAD | 0 | Exacto (Alerta) |
| `SCF-FRN-001` | Cable freno de mano der. Toyota Hilux | Pasillo B - Estante 01 - N1 | 21 UNIDAD | 21 UNIDAD | 0 | Exacto |
| `SCF-ELC-001` | Cable electrico GPT rojo 14 AWG | Zona Bobinas - Rack 01 | 305 METRO | 305 METRO | 0 | Exacto |
| `SCF-ELC-003` | Bobina cable electrico 16 AWG x100m | Zona Bobinas - Rack 02 | 6.00 BOBINA | 6.00 BOBINA | 0 | Exacto |
| `SCF-PIO-002` | Funda espiral teflonada 6.0 mm x50m | Zona Bobinas - Rack 03 | 3.50 ROLLO | 3.50 ROLLO | 0 | Exacto |
| `SCF-PIO-003` | Bobina piola inox 3.0 mm x100m | Zona Bobinas - Rack 04 | 1.50 BOBINA | 1.50 BOBINA | 0 | Exacto (Alerta) |

**Resultado de auditoria:** 100% de coincidencia entre existencias fisicas y digitales (`0%` de desfase).

---

## 5. Declaracion de Aceptacion Operativa del Cliente

El **Sr. Alfredo Chacon Quispe**, Gerente Propietario de **Solo Cables Forza** (RUC: `20606979771`), declara haber recibido el sistema web en funcionamiento, las credenciales de administracion, el manual de usuario y la capacitacion del personal de almacen, confirmando que el sistema se encuentra en uso diario y cumple a satisfaccion con las necesidades acordadas para la Version 1.0.

| Responsable | Cargo / Rol | Firma | Fecha |
| :--- | :--- | :---: | :---: |
| Sr. Alfredo Chacon Quispe | Gerente Propietario / Patrocinador - Solo Cables Forza | ____________________ | 10/12/2026 |
| Cristian Edward Carrizales Luna | Jefe de Proyecto / Desarrollador | ____________________ | 10/12/2026 |
