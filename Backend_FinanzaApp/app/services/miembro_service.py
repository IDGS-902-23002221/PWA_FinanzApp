from flask_jwt_extended import current_user
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import Cartera, MiembroCartera
from app.services import notificacion_service
from app.utils import seguridad


def eliminar(id_cartera, id_usuario):
    fila, error = _membresia_actual(id_cartera)
    if error:
        return error

    membresia, cartera = fila
    if membresia.rol != "ADMIN":
        return {
            "ok": False,
            "mensaje": (
                "Solo el propietario o administrador puede eliminar colaboradores."
            ),
        }, 403

    if cartera.estado != "ACTIVA":
        return {
            "ok": False,
            "mensaje": ("Solo se pueden eliminar colaboradores de una cartera activa."),
        }, 409

    if id_usuario == current_user.idUsuario:
        return {
            "ok": False,
            "mensaje": "El propietario no puede eliminarse a sí mismo.",
        }, 409

    objetivo = db.session.get(MiembroCartera, (id_cartera, id_usuario))
    if objetivo is None or objetivo.estado != "ACTIVO":
        return {"ok": False, "mensaje": "Colaborador no encontrado."}, 404

    if objetivo.rol == "ADMIN":
        return {
            "ok": False,
            "mensaje": "No se puede eliminar al administrador de la cartera.",
        }, 409

    _dar_baja(objetivo)
    # El colaborador dado de baja recibe el aviso en la misma transacción (issue #360).
    notificacion_service.notificar(
        objetivo.usuarioId,
        "SISTEMA",
        "Saliste de una cartera",
        f'El propietario te dio de baja de "{cartera.nombre}". '
        "Ya no tienes acceso a sus movimientos.",
    )
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {
            "ok": False,
            "mensaje": "No se pudo eliminar al colaborador.",
        }, 503

    return {
        "ok": True,
        "data": {
            "idUsuario": objetivo.usuarioId,
            "estado": objetivo.estado,
            "fechaBaja": objetivo.fechaBaja.isoformat(),
        },
        "mensaje": "Colaborador eliminado correctamente.",
    }, 200


def salir(id_cartera):
    fila, error = _membresia_actual(id_cartera)
    if error:
        return error

    membresia, cartera = fila
    if membresia.rol == "ADMIN":
        return {
            "ok": False,
            "mensaje": (
                "El propietario no puede salir de la cartera; debe delegar o cerrarla."
            ),
        }, 409

    if cartera.estado != "ACTIVA":
        return {
            "ok": False,
            "mensaje": "Solo se puede salir de una cartera activa.",
        }, 409

    _dar_baja(membresia)
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {"ok": False, "mensaje": "No se pudo salir de la cartera."}, 503

    return {
        "ok": True,
        "data": {
            "carteraId": id_cartera,
            "usuarioId": membresia.usuarioId,
            "estado": membresia.estado,
            "fechaBaja": membresia.fechaBaja.isoformat(),
        },
        "mensaje": "Saliste de la cartera correctamente.",
    }, 200


def _membresia_actual(id_cartera):
    try:
        fila = db.session.execute(
            db.select(MiembroCartera, Cartera)
            .join(Cartera, Cartera.idCartera == MiembroCartera.carteraId)
            .where(
                MiembroCartera.carteraId == id_cartera,
                MiembroCartera.usuarioId == current_user.idUsuario,
                MiembroCartera.estado == "ACTIVO",
            )
        ).first()
    except SQLAlchemyError:
        db.session.rollback()
        return None, (
            {"ok": False, "mensaje": "No se pudo validar la cartera."},
            503,
        )

    if fila is None:
        return None, ({"ok": False, "mensaje": "Cartera no encontrada."}, 404)
    return fila, None


def _dar_baja(membresia):
    membresia.estado = "BAJA"
    membresia.fechaBaja = seguridad.ahora_utc()
