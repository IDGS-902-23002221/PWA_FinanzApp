-- ==========================================================
-- FinanzApp — Elimina tablas huérfanas [#TG-375]
-- MONITOREO_SONDA: muestras de la sonda de BD, retirada del
-- monitoreo (ahora se usan los logs de acceso). Sin modelo ni uso.
-- Sin GO ni BEGIN/END: cada paso es un IF de una sola línea.
-- Respaldo de las 720 filas tomado antes de ejecutar.
-- ==========================================================

IF OBJECT_ID('dbo.MONITOREO_SONDA', 'U') IS NOT NULL DROP TABLE dbo.MONITOREO_SONDA
