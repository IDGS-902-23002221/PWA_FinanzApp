-- ==========================================================
-- FinanzApp — Restaura NOTIFICACION.fechaLectura
-- La usan GET /notificaciones y PUT /notificaciones/leidas.
-- Idempotente: solo agrega la columna si no existe.
-- ==========================================================

IF COL_LENGTH('dbo.NOTIFICACION', 'fechaLectura') IS NULL
    ALTER TABLE dbo.NOTIFICACION ADD fechaLectura DATETIME2 NULL;
GO
