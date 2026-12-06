import math
from datetime import timedelta

from flask_jwt_extended import current_user
from sqlalchemy import func
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db
from app.models import ComentarioLanding
from app.utils import seguridad, validacion
from app.utils.serializers import serializar_comentario

# Anti-spam: máximo de comentarios por IP dentro de la ventana.
LIMITE_POR_IP = 3
VENTANA_MINUTOS = 10
ROLES_BUZON = {"ADMIN"}
ESTADOS_BUZON = {"PENDIENTE", "EN_PROCESO", "COMPLETADO"}
TRANSICIONES = {
    "PENDIENTE": {"EN_PROCESO"},
    "EN_PROCESO": {"COMPLETADO", "PENDIENTE"},
    "COMPLETADO": {"EN_PROCESO"},
}


def listar_comentarios(pagina="1", por_pagina="10", estado=None):
    if current_user.rolGlobal not in ROLES_BUZON:
        return {
            "ok": False,
            "mensaje": "No tienes permisos para ver los comentarios.",
        }, 403

    pagina, error = validacion.entero_parametro("pagina", pagina, 1)
    if error:
        return {"ok": False, "mensaje": error}, 400
    por_pagina, error = validacion.entero_parametro("porPagina", por_pagina, 1, 100)
    if error:
        return {"ok": False, "mensaje": error}, 400

    filtros = [ComentarioLanding.estado != "ARCHIVADO"]
    if estado is not None:
        estado = estado.strip().upper() if isinstance(estado, str) else ""
        if estado not in ESTADOS_BUZON:
            return {"ok": False, "mensaje": "El estado solicitado no es válido."}, 400
        filtros.append(ComentarioLanding.estado == estado)

    try:
        total = db.session.execute(
            db.select(func.count()).select_from(ComentarioLanding).where(*filtros)
        ).scalar_one()
        comentarios = (
            db.session.execute(
                db.select(ComentarioLanding)
                .where(*filtros)
                .order_by(
                    ComentarioLanding.fechaCreacion.desc(),
                    ComentarioLanding.idComentario.desc(),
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
            "mensaje": "No se pudieron obtener los comentarios.",
        }, 503

    return {
        "ok": True,
        "data": [serializar_comentario(comentario) for comentario in comentarios],
        "paginacion": {
            "pagina": pagina,
            "porPagina": por_pagina,
            "total": total,
            "totalPaginas": math.ceil(total / por_pagina) if total else 0,
        },
        "mensaje": "Comentarios obtenidos correctamente.",
    }, 200

def cambiar_estado_comentario(id_comentario, nuevo_estado):
    if current_user.rolGlobal not in ROLES_BUZON:
        return {
            "ok": False,
            "mensaje": "No tienes permisos para cambiar el estado de los comentarios.",
        }, 403

    comentario = db.session.get(ComentarioLanding, id_comentario)
    if comentario is None:
        return {"ok": False, "mensaje": "Comentario no encontrado."}, 404

    if not isinstance(nuevo_estado, str):
        return {"ok": False, "mensaje": "El estado solicitado no es válido."}, 400

    nuevo_estado = nuevo_estado.strip().upper()
    if nuevo_estado not in ESTADOS_BUZON:
        return {
            "ok": False,
            "mensaje": f"Estado inválido: {nuevo_estado}.",
        }, 400

    if comentario.estado == "ARCHIVADO":
        return {
            "ok": False,
            "mensaje": "No se puede cambiar el estado de un comentario archivado.",
        }, 409
    
    permitidos = TRANSICIONES.get(comentario.estado, set())
    if nuevo_estado not in permitidos:
        return {
            "ok": False,
            "mensaje": f"No se puede pasar de {comentario.estado} a {nuevo_estado}.",
        }, 409

    comentario.estado = nuevo_estado
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {
            "ok": False,
            "mensaje": "No se pudo cambiar el estado del comentario.",
        }, 503

    return {
        "ok": True,
        "data": serializar_comentario(comentario),
        "mensaje": f"Estado del comentario cambiado a {nuevo_estado}.",
    }, 200

def archivar_comentario(id_comentario):
    if current_user.rolGlobal not in ROLES_BUZON:
        return {
            "ok": False,
            "mensaje": "No tienes permisos para archivar comentarios.",
        }, 403

    comentario = db.session.get(ComentarioLanding, id_comentario)
    if comentario is None:
        return {"ok": False, "mensaje": "Comentario no encontrado."}, 404

    # Archivar es una baja lógica: el registro se conserva con otro estado.
    comentario.estado = "ARCHIVADO"
    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {
            "ok": False,
            "mensaje": "No se pudo archivar el comentario.",
        }, 503

    return {
        "ok": True,
        "data": serializar_comentario(comentario),
        "mensaje": "Comentario archivado correctamente.",
    }, 200


def crear_comentario(nombre, correo, comentario, ip=None):
    nombre = _texto(nombre)
    correo = _texto(correo)
    comentario = _texto(comentario)

    if not nombre or not correo or not comentario:
        return {"ok": False, "mensaje": "Todos los campos son obligatorios."}, 400

    if len(nombre) > 120:
        return {
            "ok": False,
            "mensaje": "El nombre no puede exceder los 120 caracteres.",
        }, 400

    if len(correo) > 254:
        return {
            "ok": False,
            "mensaje": "El correo no puede exceder los 254 caracteres.",
        }, 400

    if len(comentario) > 2000:
        return {
            "ok": False,
            "mensaje": "El comentario no puede exceder los 2000 caracteres.",
        }, 400

    if not validacion.correo_valido(correo):
        return {
            "ok": False,
            "mensaje": "El correo proporcionado no es válido.",
        }, 400

    nuevo_comentario = ComentarioLanding(
        nombre=nombre,
        correo=correo,
        comentario=comentario,
        ip=ip,
        estado="PENDIENTE",
    )

    try:
        # El conteo va antes de agregar la fila: si no, la inserción pendiente
        # se contaría a sí misma en el flush que dispara el SELECT.
        if _supera_limite(ip):
            return {
                "ok": False,
                "mensaje": (
                    "Recibimos varios mensajes tuyos. Intenta de nuevo más tarde."
                ),
            }, 429
        db.session.add(nuevo_comentario)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {
            "ok": False,
            "mensaje": "No se pudo guardar el comentario. Inténtalo de nuevo.",
        }, 503

    return {
        "ok": True,
        "data": serializar_comentario(nuevo_comentario),
        "mensaje": "Comentario creado correctamente.",
    }, 201


def _texto(valor):
    if not isinstance(valor, str):
        return ""
    return valor.strip()


def _supera_limite(ip):
    if not ip:
        return False

    corte = seguridad.ahora_utc() - timedelta(minutes=VENTANA_MINUTOS)
    total = db.session.execute(
        db.select(func.count())
        .select_from(ComentarioLanding)
        .where(
            ComentarioLanding.ip == ip,
            ComentarioLanding.fechaCreacion >= corte,
        )
    ).scalar_one()

    return total >= LIMITE_POR_IP
