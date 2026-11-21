# Documento de Arquitectura de Software y Modelo de Base de Datos

**Empresa:** Solo Cables Forza (RUC: 20606979771)  
**Proyecto:** Sistema de Gestion de Stock e Inventario de Cables  
**Entregable:** Hito 2 (`EDT 2.1, 2.2, 2.3 y 2.4`) - Actualizado con cambio aprobado `SCC-001`  
**Fecha base:** 07 de octubre de 2026 (Revision SCC-001: 17 de noviembre de 2026)  
**Autores:** Leydi Susan Mamani Delgado (Analista / Diseno), Cristian Edward Carrizales Luna (Jefe de Proyecto / Auditor)

---

## 1. Arquitectura General del Sistema

El sistema adopta una **arquitectura web cliente-servidor en capas**, garantizando separacion clara entre presentacion, logica de negocio y persistencia de datos (`RNF04`), facilitando mantenimiento y despliegue rapido tanto en servidor local de tienda como en nube (Render / Docker).

```mermaid
flowchart LR
    UI["Interfaz Web Responsiva<br/>(HTML5 / CSS3 / JS)"] -->|REST JSON + Cookie HttpOnly| CTRL["Controladores y Rutas<br/>(Express + Middlewares Auth/Rol)"]
    CTRL --> SVC["Servicios de Negocio<br/>(Inventario, Movimientos/Unidades, Auth, Backups)"]
    SVC --> MDL["Modelos de Datos<br/>(SQL parametrizado)"]
    MDL --> DB[("SQLite WAL<br/>inventario_forza.db")]
    SVC --> BK["Copias de Seguridad<br/>(backups/*.db)"]
```

### Decisiones Tecnicas Clave
- **Backend (`Node.js + Express`):** Servidor ligero con tiempos de respuesta promedio de `1.36 ms` en consultas filtradas, cumpliendo ampliamente `RNF03` (`< 2 s`).
- **Persistencia (`SQLite` en modo WAL):** Base de datos relacional transaccional en archivo unico, ideal para un negocio de presupuesto fijo (`S/ 700.00`), con claves foraneas activas (`PRAGMA foreign_keys = ON`) y respaldos instantaneos sin servicios externos complejos.
- **Atomicidad de Stock (`RF02` / `R04`):** Toda entrada o salida se ejecuta dentro de `BEGIN IMMEDIATE ... COMMIT / ROLLBACK`, evitando condiciones de carrera y saldos negativos.
- **Seguridad (`RNF01` / `R06`):** Contrasenas cifradas con `scrypt` y sal aleatoria de 16 bytes, sesiones con expiracion en base de datos, cookies `HttpOnly` y middleware `requireAdmin` para proteger rutas administrativas.

---

## 2. Diagrama Entidad-Relacion (BD v1.1 con SCC-001)

```mermaid
erDiagram
    USUARIOS ||--o{ SESIONES : "inicia"
    USUARIOS ||--o{ MOVIMIENTOS : "registra"
    USUARIOS ||--o{ RESPALDOS : "ejecuta"
    CATEGORIAS ||--o{ PRODUCTOS : "clasifica"
    PRODUCTOS ||--o{ MOVIMIENTOS : "genera_kardex"

    USUARIOS {
        int id PK
        text username UK
        text password_hash
        text nombre_completo
        text rol "ADMIN | OPERADOR"
        int activo
        text ultimo_acceso
    }
    CATEGORIAS {
        int id PK
        text nombre UK
        text descripcion
        int activo
    }
    PRODUCTOS {
        int id PK
        text codigo UK
        text descripcion
        int categoria_id FK
        text marca
        text calibre_medida
        real longitud
        text unidad_venta "METRO|BOBINA|ROLLO|UNIDAD"
        real precio_unitario
        real stock_actual
        real stock_minimo
        text ubicacion "SCC-001"
        text estado "ACTIVO | INACTIVO"
    }
    MOVIMIENTOS {
        int id PK
        text fecha
        int producto_id FK
        text tipo "ENTRADA | SALIDA"
        real cantidad
        text unidad_operacion
        real cantidad_aplicada
        real stock_anterior
        real stock_posterior
        text referencia
        text observacion
        int usuario_id FK
    }
    RESPALDOS {
        int id PK
        text nombre_archivo
        int tamano_bytes
        text tipo "MANUAL | AUTOMATICO"
        text estado "EXITOSO | ERROR"
        int usuario_id FK
        text creado_en
    }
```

---

## 3. Reglas de Integridad y Conversion de Unidades (`HU-06`)

Tras la revision tecnica del Sprint 2, se estandarizo el manejo de presentaciones en `src/utils/units.js`:
1. Cada cable define su **unidad base** (`UNIDAD`, `METRO`, `BOBINA` o `ROLLO`) y su **longitud en metros** (por ejemplo, `100 m` por bobina o `50 m` por rollo).
2. Al retirar o ingresar **metros sueltos** sobre un producto controlado por `BOBINA` o `ROLLO`, el sistema convierte automaticamente: `cantidad_aplicada = cantidad_metros / longitud_base`.
3. Al ingresar o retirar una `BOBINA` o `ROLLO` sobre un producto controlado por `METRO`, aplica: `cantidad_aplicada = cantidad * longitud_base`.
4. Se rechaza cualquier combinacion incompatible (por ejemplo, operar `BOBINA` sobre un cable terminado vendido por `UNIDAD`) y se bloquea toda salida cuyo `stock_posterior < 0`.

---

## 4. Esquema de Seguridad y Copias de Seguridad (`EDT 2.3`)

| Componente | Mecanismo Implementado | Requisito / Riesgo |
| :--- | :--- | :---: |
| Autenticacion | Cifrado `crypto.scryptSync` + verificacion `timingSafeEqual` + tabla `sesiones` | `RNF01`, `HU-08` |
| Control de roles | `ADMIN` (acceso total) vs `OPERADOR` (consulta, alta de cables y movimientos; HTTP 403 en admin/reportes) | `RNF01`, `R06` |
| Inmutabilidad Kardex | No existen endpoints `PUT` ni `DELETE` sobre `movimientos`; los cables se desactivan por baja logica | `RF06`, `RF07` |
| Copias de seguridad | Ejecucion automatica diaria (`setInterval`) y manual desde interfaz previo `PRAGMA wal_checkpoint(TRUNCATE)` | `RNF04`, `R05` |

---

## 5. Flujo de Navegacion y Criterio de Usabilidad (`<= 3 clics`)

- **Consulta en mostrador:** Ingreso a *Inventario de Cables* (1 clic) -> escritura en buscador instantaneo (`< 50 ms`).
- **Entrada o Salida rapida:** En la tabla de inventario, clic en `+ Ent.` o `- Sal.` (1 clic) -> ingresar cantidad -> clic en `Confirmar` (2 clics totales).
- **Atencion de alertas:** Clic en insignia roja superior -> clic en `+ Registrar Entrada` sobre el cable critico (2 clics).

---

## 6. Aprobacion de Arquitectura y Diseno (Hito 2)

| Responsable | Rol | Firma | Fecha |
| :--- | :--- | :---: | :---: |
| Cristian Edward Carrizales Luna | Jefe de Proyecto / Auditor | ____________________ | 07/10/2026 |
| Sr. Alfredo Chacon Quispe | Cliente / Aprobador - Solo Cables Forza | ____________________ | 07/10/2026 |