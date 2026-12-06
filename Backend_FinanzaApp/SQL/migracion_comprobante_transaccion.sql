-- ==========================================================
-- FinanzApp — Comprobante de transacción
-- Guarda la foto del ticket junto al movimiento.
-- Idempotente: solo agrega columnas si no existen.
-- ==========================================================

IF COL_LENGTH('dbo.TRANSACCIONES', 'comprobanteImagen') IS NULL
    ALTER TABLE dbo.TRANSACCIONES ADD comprobanteImagen VARBINARY(MAX) NULL;
GO

IF COL_LENGTH('dbo.TRANSACCIONES', 'comprobanteMime') IS NULL
    ALTER TABLE dbo.TRANSACCIONES ADD comprobanteMime VARCHAR(20) NULL;
GO
