from sqlalchemy.dialects.mssql import DATETIME2

from app.extensions import db


class HiloAsistente(db.Model):
    __tablename__ = "HILO_ASISTENTE"
    __table_args__ = (
        db.Index("IX_HILO_ASISTENTE_usuario_fecha", "usuarioId", "fechaActualizacion"),
    )

    idHilo = db.Column(db.Integer, primary_key=True)
    usuarioId = db.Column(
        db.Integer,
        db.ForeignKey("USUARIO.idUsuario", ondelete="NO ACTION"),
        nullable=False,
    )
    titulo = db.Column(db.Unicode(120), nullable=False)
    fechaCreacion = db.Column(
        DATETIME2, nullable=False, server_default=db.func.sysutcdatetime()
    )
    fechaActualizacion = db.Column(
        DATETIME2, nullable=False, server_default=db.func.sysutcdatetime()
    )


class MensajeAsistente(db.Model):
    __tablename__ = "MENSAJE_ASISTENTE"
    __table_args__ = (
        db.Index("IX_MENSAJE_ASISTENTE_hilo_fecha", "hiloId", "fechaCreacion"),
        db.CheckConstraint(
            "rol IN ('usuario', 'asistente')", name="CK_MENSAJE_ASISTENTE_rol"
        ),
        db.CheckConstraint(
            "propuestaEstado IS NULL OR propuestaEstado IN "
            "('pendiente', 'confirmada', 'rechazada', 'expirada')",
            name="CK_MENSAJE_ASISTENTE_estado",
        ),
    )

    idMensaje = db.Column(db.Integer, primary_key=True)
    hiloId = db.Column(
        db.Integer,
        db.ForeignKey("HILO_ASISTENTE.idHilo", ondelete="NO ACTION"),
        nullable=False,
    )
    rol = db.Column(db.String(10), nullable=False)
    contenido = db.Column(db.Unicode, nullable=False)
    propuestaHerramienta = db.Column(db.String(30))
    propuestaResumen = db.Column(db.Unicode(1000))
    propuestaArgs = db.Column(db.Unicode)
    propuestaEstado = db.Column(db.String(12))
    propuestaExpira = db.Column(DATETIME2)
    fechaCreacion = db.Column(
        DATETIME2, nullable=False, server_default=db.func.sysutcdatetime()
    )
