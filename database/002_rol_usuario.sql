-- Parkito - T09: rol del usuario. Ejecutar despues de parkito.sql
ALTER TABLE usuario
  ADD COLUMN rol VARCHAR(15) NOT NULL DEFAULT 'USUARIO'
  CHECK (rol IN ('USUARIO', 'PROPIETARIO'));
