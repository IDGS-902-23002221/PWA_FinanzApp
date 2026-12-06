-- ==========================================================
-- FinanzApp — Migración asistente con IA
-- Hilos y mensajes del chat persistidos (antes vivían en memoria).
-- Idempotente: solo crea tablas e índices si no existen.
-- ==========================================================

IF OBJECT_ID('dbo.HILO_ASISTENTE', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.HILO_ASISTENTE (
        idHilo INT IDENTITY(1,1) NOT NULL,
        usuarioId INT NOT NULL,
        titulo NVARCHAR(120) NOT NULL,
        fechaCreacion DATETIME2 NOT NULL CONSTRAINT DF_HILO_ASISTENTE_creacion DEFAULT SYSUTCDATETIME(),
        fechaActualizacion DATETIME2 NOT NULL CONSTRAINT DF_HILO_ASISTENTE_actualizacion DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_HILO_ASISTENTE PRIMARY KEY (idHilo),
        CONSTRAINT FK_HILO_ASISTENTE_usuario FOREIGN KEY (usuarioId)
            REFERENCES dbo.USUARIO (idUsuario)
    );
    CREATE INDEX IX_HILO_ASISTENTE_usuario_fecha
        ON dbo.HILO_ASISTENTE (usuarioId, fechaActualizacion);
END;
GO

IF OBJECT_ID('dbo.MENSAJE_ASISTENTE', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.MENSAJE_ASISTENTE (
        idMensaje INT IDENTITY(1,1) NOT NULL,
        hiloId INT NOT NULL,
        rol VARCHAR(10) NOT NULL,
        contenido NVARCHAR(MAX) NOT NULL,
        propuestaHerramienta VARCHAR(30) NULL,
        propuestaResumen NVARCHAR(1000) NULL,
        propuestaArgs NVARCHAR(MAX) NULL,
        propuestaEstado VARCHAR(12) NULL,
        propuestaExpira DATETIME2 NULL,
        fechaCreacion DATETIME2 NOT NULL CONSTRAINT DF_MENSAJE_ASISTENTE_creacion DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_MENSAJE_ASISTENTE PRIMARY KEY (idMensaje),
        CONSTRAINT FK_MENSAJE_ASISTENTE_hilo FOREIGN KEY (hiloId)
            REFERENCES dbo.HILO_ASISTENTE (idHilo),
        CONSTRAINT CK_MENSAJE_ASISTENTE_rol CHECK (rol IN ('usuario', 'asistente')),
        CONSTRAINT CK_MENSAJE_ASISTENTE_estado CHECK (
            propuestaEstado IS NULL OR
            propuestaEstado IN ('pendiente', 'confirmada', 'rechazada', 'expirada')
        )
    );
    CREATE INDEX IX_MENSAJE_ASISTENTE_hilo_fecha
        ON dbo.MENSAJE_ASISTENTE (hiloId, fechaCreacion);
END;
GO
