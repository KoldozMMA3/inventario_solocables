-- Solicitud de Control de Cambios: SCC-001 (Fecha de recepcion: 14/11/2026)
-- Solicitante: Sr. Alfredo Chacon Quispe (Gerente de Solo Cables Forza)
-- Descripcion: Incorporar campo de ubicacion fisica en estante/pasillo (HU-11)

ALTER TABLE productos ADD COLUMN ubicacion TEXT NOT NULL DEFAULT 'Sin asignar';
CREATE INDEX IF NOT EXISTS idx_productos_ubicacion ON productos(ubicacion);