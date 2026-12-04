from flask_jwt_extended import current_user
from sqlalchemy import func, update
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import MiembroCartera, Notificacion, PreferenciaUsuario
from app.utils import seguridad, validacion

COLUMNA_POR_TIPO = {
    "MOVIMIENTO": "notificacionesMovimientos",
    "SISTEMA": "notificacionesSistema",
    "PAGOS": "notificacionesPagos",
}


def puede_notificar(usuario_id, tipo):
    columna = COLUMNA_POR_TIPO.get(tipo)
    if columna is None:
        return False

    preferencia = db.session.get(PreferenciaUsuario, usuario_id)
    if preferencia is None:
        # Sin fila de preferencias se aplican los defaults: todas activadas.
        return True
    return getattr(preferencia, columna)


def notificar(usuario_id, tipo, titulo, mensaje):
    if not puede_notificar(usuario_id, tipo):
        return False

    db.session.add(
        Notificacion(
            usuarioId=usuario_id,
            titulo=titulo,
            mensaje=mensaje,
            tipo=tipo,
        )
    )
    return True


def notificar_a_cartera(cartera_id, excluir_usuario_id, tipo, titulo, mensaje):
    miembros = (
        db.session.execute(
            db.select(MiembroCartera.usuarioId).where(
                MiembroCartera.carteraId == cartera_id,
                MiembroCartera.estado == "ACTIVO",
                MiembroCartera.usuarioId != excluir_usuario_id,
            )
        )
        .scalars()
        .all()
    )

    enviadas = 0
    for usuario_id in miembros:
        if notificar(usuario_id, tipo, titulo, mensaje):
            enviadas += 1
    return enviadas


# Consulta y lectura de las notificaciones del usuario autenticado.


def _serializar(notificacion):
    return {
        "idNotificacion": notificacion.idNotificacion,
        "titulo": notificacion.titulo,
        "mensaje": notificacion.mensaje,
        "tipo": notificacion.tipo,
        "fechaCreacion": (
            notificacion.fechaCreacion.isoformat()
            if notificacion.fechaCreacion
            else None
        ),
        "leida": notificacion.fechaLectura is not None,
        "fechaLectura": (
            notificacion.fechaLectura.isoformat() if notificacion.fechaLectura else None
        ),
    }


def listar(pagina="1", por_pagina="20"):
    pagina, error = validacion.entero_parametro("pagina", pagina, 1)
    if error:
        return {"ok": False, "mensaje": error}, 400
    por_pagina, error = validacion.entero_parametro("porPagina", por_pagina, 1, 100)
    if error:
        return {"ok": False, "mensaje": error}, 400

    filtros = [Notificacion.usuarioId == current_user.idUsuario]
    try:
        total = db.session.execute(
            db.select(func.count()).select_from(Notificacion).where(*filtros)
        ).scalar_one()
        no_leidas = db.session.execute(
            db.select(func.count())
            .select_from(Notificacion)
            .where(*filtros, Notificacion.fechaLectura.is_(None))
        ).scalar_one()
        filas = (
            db.session.execute(
                db.select(Notificacion)
                .where(*filtros)
                .order_by(
                    Notificacion.fechaCreacion.desc(),
                    Notificacion.idNotificacion.desc(),
                )
                .offset((pagina - 1) * por_pagina)
                .limit(por_pagina)
            )
            .scalars()
            .all()
        )
    except SQLAlchemyError:
        db.session.rollback()
        return {
            "ok": False,
            "mensaje": "No se pudieron obtener las notificaciones.",
        }, 503

    total_paginas = (total + por_pagina - 1) // por_pagina if total else 0
    return {
        "ok": True,
        "data": {
            "notificaciones": [_serializar(fila) for fila in filas],
            "noLeidas": no_leidas,
            "paginacion": {
                "pagina": pagina,
                "porPagina": por_pagina,
                "total": total,
                "totalPaginas": total_paginas,
            },
        },
        "mensaje": "Notificaciones obtenidas correctamente.",
    }, 200


def marcar_leida(id_notificacion):
    notificacion = db.session.get(Notificacion, id_notificacion)
    if notificacion is None or notificacion.usuarioId != current_user.idUsuario:
        return {"ok": False, "mensaje": "Notificación no encontrada."}, 404

    if notificacion.fechaLectura is None:
        notificacion.fechaLectura = seguridad.ahora_utc()
        try:
            db.session.commit()
        except SQLAlchemyError:
            db.session.rollback()
            return {
                "ok": False,
                "mensaje": "No se pudo marcar la notificación como leída.",
            }, 503

    return {
        "ok": True,
        "data": {"notificacion": _serializar(notificacion)},
        "mensaje": "Notificación marcada como leída.",
    }, 200


def marcar_todas_leidas():
    try:
        resultado = db.session.execute(
            update(Notificacion)
            .where(
                Notificacion.usuarioId == current_user.idUsuario,
                Notificacion.fechaLectura.is_(None),
            )
            .values(fechaLectura=seguridad.ahora_utc())
        )
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {
            "ok": False,
            "mensaje": "No se pudieron marcar las notificaciones como leídas.",
        }, 503

    return {
        "ok": True,
        "data": {"actualizadas": resultado.rowcount or 0},
        "mensaje": "Notificaciones marcadas como leídas.",
    }, 200
