"""Orquesta al asistente: historial, bucle de herramientas y confirmaciones."""

import json
import logging
import sys
from datetime import timedelta

from app.extensions import db
from app.models import HiloAsistente, MensajeAsistente
from app.services import asistente_acciones as acciones
from app.services import asistente_cliente as cliente
from app.services import asistente_contexto as contexto
from app.services import asistente_herramientas as herramientas
from app.services import asistente_resolver as resolver
from app.services import asistente_ticket as ticket
from app.services import cartera_service
from app.utils import seguridad

bitacora = logging.getLogger("finanzapp.asistente")
if not bitacora.handlers:
    _manejador = logging.StreamHandler(sys.stdout)
    _manejador.setFormatter(logging.Formatter("asistente: %(message)s"))
    bitacora.addHandler(_manejador)
bitacora.setLevel(logging.INFO)

EXPIRACION_PROPUESTA_MIN = 15
MAX_HISTORIAL = 60
MAX_CARACTERES_HISTORIAL = 24000
MAX_PASOS = 3
MAX_IMAGEN = 8_000_000


def listar_hilos(usuario_id):
    filas = (
        db.session.execute(
            db.select(HiloAsistente)
            .where(HiloAsistente.usuarioId == usuario_id)
            .order_by(HiloAsistente.fechaActualizacion.desc())
            .limit(20)
        )
        .scalars()
        .all()
    )
    data = [{"id": str(hilo.idHilo), "titulo": hilo.titulo} for hilo in filas]
    return {"ok": True, "data": data, "mensaje": "Hilos obtenidos."}, 200


def obtener_historial(usuario_id, hilo_id):
    hilo = _hilo(usuario_id, hilo_id)
    if hilo is None:
        return {"ok": False, "mensaje": "El hilo no existe."}, 404
    mensajes = (
        db.session.execute(
            db.select(MensajeAsistente)
            .where(MensajeAsistente.hiloId == hilo.idHilo)
            .order_by(MensajeAsistente.fechaCreacion, MensajeAsistente.idMensaje)
        )
        .scalars()
        .all()
    )
    return {
        "ok": True,
        "data": [_a_dto(mensaje) for mensaje in mensajes],
        "mensaje": "Historial obtenido.",
    }, 200


def eliminar_hilo(usuario_id, hilo_id):
    hilo = _hilo(usuario_id, hilo_id)
    if hilo is None:
        return {"ok": False, "mensaje": "El hilo no existe."}, 404
    db.session.execute(
        db.delete(MensajeAsistente).where(MensajeAsistente.hiloId == hilo.idHilo)
    )
    db.session.delete(hilo)
    db.session.commit()
    return {"ok": True, "data": {"hiloId": hilo_id}, "mensaje": "Chat eliminado."}, 200


def propuesta_pendiente(hilo_id):
    mensaje = _pendiente(_hilo(None, hilo_id))
    if mensaje is None:
        return None
    return {
        "mensaje_id": str(mensaje.idMensaje),
        "titulo": mensaje.propuestaHerramienta or "Acción",
        "detalle": mensaje.propuestaResumen or mensaje.contenido,
        "args_json": mensaje.propuestaArgs or "{}",
    }


def conversar(usuario_id, nombre, texto, hilo_id=None, al_fragmento=None):
    limpio = texto.strip() if isinstance(texto, str) else ""
    if not limpio:
        return {"ok": False, "mensaje": "El mensaje está vacío."}, 400
    if len(limpio) > 1000:
        return {"ok": False, "mensaje": "El mensaje admite hasta 1000 caracteres."}, 400
    if not cliente.configurado():
        return {
            "ok": False,
            "mensaje": "El asistente aún no está configurado en el servidor.",
        }, 502

    hilo = _hilo(usuario_id, hilo_id)
    if hilo is None:
        hilo = HiloAsistente(usuarioId=usuario_id, titulo=_titulo(limpio))
        db.session.add(hilo)
        db.session.flush()
    db.session.add(
        MensajeAsistente(hiloId=hilo.idHilo, rol="usuario", contenido=limpio)
    )
    _tocar(hilo)
    db.session.commit()

    pendiente = _pendiente(hilo)
    mensajes = _mensajes_para_modelo(hilo, limpio, pendiente)
    instrucciones = contexto.instrucciones(nombre, usuario_id)
    definiciones = herramientas.definiciones()
    texto_final, usadas, propuesta_guardada = "", [], None

    for _ in range(MAX_PASOS):
        respuesta = cliente.completar(
            instrucciones, mensajes, definiciones, str(hilo.idHilo), al_fragmento
        )
        if respuesta is None:
            return {
                "ok": False,
                "mensaje": "No pude contactar al asistente. Intenta de nuevo.",
            }, 502
        if respuesta.get("contenido"):
            texto_final = respuesta["contenido"]
        llamadas = respuesta.get("llamadas") or []

        if len(llamadas) > 1:
            mensajes.append(("user", _NOTA_UNA_HERRAMIENTA))
            continue
        if not llamadas:
            break

        llamada = llamadas[0]
        nombre_herramienta = llamada.get("nombre") or ""
        if nombre_herramienta in ("consultar", "reporte", "calcular"):
            usadas.append(nombre_herramienta)
            propuesta, error = acciones.validar(
                nombre_herramienta, llamada.get("args") or {}
            )
            bitacora.info(
                "%s %s: %s",
                nombre_herramienta,
                "ok" if propuesta else "error",
                (error or "")[:120],
            )
            if texto_final:
                mensajes.append(("assistant", texto_final))
            mensajes.append(
                ("user", _nota_resultado(nombre_herramienta, propuesta, error))
            )
            texto_final = ""
            continue

        if nombre_herramienta == "confirmar_pendiente":
            if pendiente is None:
                mensajes.append(("user", _NOTA_SIN_PENDIENTE))
                continue
            dto = _resolver(hilo, pendiente.idMensaje, True)
            return {
                "ok": True,
                "data": {**dto, "hiloId": str(hilo.idHilo)},
                "mensaje": "Respuesta generada.",
            }, 200

        propuesta, error = acciones.validar(
            nombre_herramienta, llamada.get("args") or {}
        )
        bitacora.info(
            "%s %s: %s",
            nombre_herramienta,
            "ok" if propuesta else "error",
            (error or "")[:120],
        )
        if propuesta is None:
            usadas.append(nombre_herramienta)
            if texto_final:
                mensajes.append(("assistant", texto_final))
                texto_final = ""
            mensajes.append(("user", _nota_corregir(error)))
            continue
        propuesta_guardada = (nombre_herramienta, propuesta, texto_final)
        break

    if propuesta_guardada is not None:
        nombre_herramienta, propuesta, intro = propuesta_guardada
        dto = _guardar_propuesta(
            hilo, nombre_herramienta, propuesta, intro or "Te propongo esto:"
        )
        return {
            "ok": True,
            "data": {**dto, "hiloId": str(hilo.idHilo)},
            "mensaje": "Respuesta generada.",
        }, 200

    if not texto_final:
        if usadas:
            mensajes.append(("user", _NOTA_RESPONDER))
            final = cliente.completar(
                instrucciones, mensajes, [], str(hilo.idHilo), al_fragmento
            )
            if final and final.get("contenido"):
                texto_final = final["contenido"]
        texto_final = texto_final or "Decime qué necesitás y lo vemos."

    dto = _guardar(hilo, "asistente", texto_final)
    return {
        "ok": True,
        "data": {**dto, "hiloId": str(hilo.idHilo)},
        "mensaje": "Respuesta generada.",
    }, 200


def confirmar(usuario_id, mensaje_id, confirmar):
    if not mensaje_id:
        return {"ok": False, "mensaje": "La propuesta no existe o expiró."}, 404
    if not isinstance(confirmar, bool):
        return {"ok": False, "mensaje": "Confirma con un valor verdadero o falso."}, 400
    try:
        id_mensaje = int(mensaje_id)
    except (TypeError, ValueError):
        return {"ok": False, "mensaje": "La propuesta no existe o expiró."}, 404
    mensaje = db.session.get(MensajeAsistente, id_mensaje)
    if mensaje is None:
        return {"ok": False, "mensaje": "La propuesta no existe o expiró."}, 404
    hilo = _hilo(usuario_id, mensaje.hiloId)
    if hilo is None:
        return {"ok": False, "mensaje": "La propuesta no existe o expiró."}, 404
    dto = _resolver(hilo, mensaje.idMensaje, confirmar)
    return {"ok": True, "data": dto, "mensaje": "Confirmación registrada."}, 200


def analizar_ticket(usuario_id, imagen, hilo_id=None, cartera=None):
    if not isinstance(imagen, str) or not imagen.startswith("data:image/"):
        return {
            "ok": False,
            "mensaje": "Manda la foto del ticket como imagen (JPG o PNG).",
        }, 400
    if len(imagen) > MAX_IMAGEN:
        return {
            "ok": False,
            "mensaje": "La foto es muy grande. Toma otra o reduce la calidad.",
        }, 400
    if not cliente.configurado():
        return {
            "ok": False,
            "mensaje": "El asistente aún no está configurado en el servidor.",
        }, 502

    hilo = _hilo(usuario_id, hilo_id)
    if hilo is None:
        hilo = HiloAsistente(usuarioId=usuario_id, titulo="Ticket de compra")
        db.session.add(hilo)
        db.session.flush()
    db.session.add(
        MensajeAsistente(
            hiloId=hilo.idHilo, rol="usuario", contenido="[foto de ticket]"
        )
    )
    _tocar(hilo)
    db.session.commit()

    leido = ticket.leer(imagen, f"ticket-{hilo.idHilo}")
    if leido is None:
        return _solo_texto(
            hilo,
            "No reconocí un ticket en la foto. Prueba con una "
            "toma más cercana y con buena luz.",
        )

    cartera_id, error = _cartera_del_ticket(cartera)
    if error:
        return _solo_texto(hilo, error)

    propuesta, error = ticket.propuesta(leido, cartera_id, imagen)
    if propuesta is None:
        return _solo_texto(hilo, error or "No pude armar el registro del ticket.")

    dto = _guardar_propuesta(hilo, "crear", propuesta, ticket.intro(leido))
    return {
        "ok": True,
        "data": {**dto, "hiloId": str(hilo.idHilo)},
        "mensaje": "Respuesta generada.",
    }, 200


# -- Persistencia y mensajes ---------------------------------------------------


def _resolver(hilo, id_mensaje, confirmar):
    mensaje = db.session.get(MensajeAsistente, id_mensaje)
    if mensaje is None or not mensaje.propuestaEstado:
        return _guardar(hilo, "asistente", "La propuesta no existe o expiró.")
    if mensaje.propuestaEstado != "pendiente":
        texto = (
            "Esa propuesta ya se confirmó."
            if mensaje.propuestaEstado == "confirmada"
            else "Esa propuesta ya no está pendiente."
        )
        return _guardar(hilo, "asistente", texto)
    if (
        mensaje.propuestaExpira is None
        or mensaje.propuestaExpira <= seguridad.ahora_utc()
    ):
        mensaje.propuestaEstado = "expirada"
        db.session.commit()
        return _guardar(hilo, "asistente", "La propuesta expiró. Pedila de nuevo.")

    if not confirmar:
        mensaje.propuestaEstado = "rechazada"
        db.session.commit()
        _guardar(hilo, "usuario", "No, cancela la propuesta.")
        return _guardar(
            hilo, "asistente", "De acuerdo, no se hizo nada. Decime cómo lo ajustamos."
        )

    herramienta = mensaje.propuestaHerramienta or ""
    try:
        args = json.loads(mensaje.propuestaArgs or "{}")
    except ValueError:
        return _guardar(
            hilo, "asistente", "La propuesta quedó ilegible. Pedila de nuevo."
        )

    mensaje.propuestaEstado = "confirmada"
    db.session.commit()
    _guardar(hilo, "usuario", "Sí, confirma la propuesta.")
    ok, texto, error = acciones.ejecutar(herramienta, args)
    return _guardar(hilo, "asistente", texto if ok else f"No se pudo: {error}")


def _guardar_propuesta(hilo, nombre_herramienta, propuesta, intro):
    if "revisa la propuesta" in intro.lower():
        intro = "Te propongo esto:"
    for anterior in (
        db.session.execute(
            db.select(MensajeAsistente).where(
                MensajeAsistente.hiloId == hilo.idHilo,
                MensajeAsistente.propuestaEstado == "pendiente",
            )
        )
        .scalars()
        .all()
    ):
        anterior.propuestaEstado = "rechazada"

    contenido = f"{intro}\n\n**{propuesta.titulo}:** {propuesta.detalle}\n¿Confirmas?"
    mensaje = MensajeAsistente(
        hiloId=hilo.idHilo,
        rol="asistente",
        contenido=contenido,
        propuestaHerramienta=nombre_herramienta,
        propuestaResumen=propuesta.detalle_guardado(),
        propuestaArgs=propuesta.args_json(),
        propuestaEstado="pendiente",
        propuestaExpira=seguridad.ahora_utc()
        + timedelta(minutes=EXPIRACION_PROPUESTA_MIN),
    )
    db.session.add(mensaje)
    _tocar(hilo)
    db.session.commit()
    return _a_dto(mensaje)


def _guardar(hilo, rol, contenido):
    mensaje = MensajeAsistente(hiloId=hilo.idHilo, rol=rol, contenido=contenido)
    db.session.add(mensaje)
    _tocar(hilo)
    db.session.commit()
    return _a_dto(mensaje)


def _solo_texto(hilo, texto):
    dto = _guardar(hilo, "asistente", texto)
    return {
        "ok": True,
        "data": {**dto, "hiloId": str(hilo.idHilo)},
        "mensaje": "Respuesta generada.",
    }, 200


def _a_dto(mensaje):
    propuesta = None
    if mensaje.propuestaEstado == "pendiente":
        propuesta = {
            "mensajeId": str(mensaje.idMensaje),
            "resumen": mensaje.propuestaResumen or mensaje.contenido,
            "estado": "pendiente",
        }
    return {
        "id": str(mensaje.idMensaje),
        "rol": mensaje.rol,
        "contenido": mensaje.contenido,
        "propuesta": propuesta,
    }


def _tocar(hilo):
    hilo.fechaActualizacion = seguridad.ahora_utc()


def _mensajes_para_modelo(hilo, texto, pendiente):
    historial = _historial(hilo)
    mensajes = [
        ("user" if m.rol == "usuario" else "assistant", m.contenido) for m in historial
    ]
    if pendiente is not None:
        mensajes.append(("user", _nota_pendiente(pendiente.propuestaResumen)))
    elif _es_confirmacion(texto):
        mensajes.append(("user", _NOTA_CONFIRMA_SIN_PENDIENTE))
    return mensajes


def _hilo(usuario_id, hilo_id):
    if hilo_id in (None, ""):
        return None
    try:
        id_hilo = int(hilo_id)
    except (TypeError, ValueError):
        return None
    hilo = db.session.get(HiloAsistente, id_hilo)
    if hilo is None or (usuario_id is not None and hilo.usuarioId != usuario_id):
        return None
    return hilo


def _historial(hilo):
    mensajes = (
        db.session.execute(
            db.select(MensajeAsistente)
            .where(MensajeAsistente.hiloId == hilo.idHilo)
            .order_by(
                MensajeAsistente.fechaCreacion.desc(), MensajeAsistente.idMensaje.desc()
            )
            .limit(MAX_HISTORIAL)
        )
        .scalars()
        .all()
    )
    mensajes = list(reversed(mensajes))
    caracteres = sum(len(m.contenido or "") for m in mensajes)
    while len(mensajes) > 2 and caracteres > MAX_CARACTERES_HISTORIAL:
        caracteres -= len(mensajes[0].contenido or "")
        mensajes = mensajes[1:]
    return mensajes


def _pendiente(hilo):
    if hilo is None:
        return None
    mensaje = db.session.execute(
        db.select(MensajeAsistente)
        .where(
            MensajeAsistente.hiloId == hilo.idHilo,
            MensajeAsistente.propuestaEstado == "pendiente",
        )
        .order_by(MensajeAsistente.idMensaje.desc())
        .limit(1)
    ).scalar_one_or_none()
    if mensaje is None:
        return None
    if (
        mensaje.propuestaExpira is None
        or mensaje.propuestaExpira <= seguridad.ahora_utc()
    ):
        mensaje.propuestaEstado = "expirada"
        db.session.commit()
        return None
    return mensaje


def _cartera_del_ticket(cartera):
    if cartera:
        return resolver.cartera(cartera)
    payload, status = cartera_service.listar(estado="ACTIVA")
    activas = (payload.get("data") or []) if status == 200 else []
    if not activas:
        return (
            None,
            "No tienes carteras activas. Crea una en la pantalla Carteras y reintenta.",
        )
    if len(activas) == 1:
        return activas[0].get("id"), None
    nombres = ", ".join(item.get("nombre", "") for item in activas)
    return None, f"¿En qué cartera registro el ticket? Tienes: {nombres}."


def _titulo(texto):
    return " ".join(texto.split())[:60] or "Chat nuevo"


def _es_confirmacion(texto):
    limpio = texto.strip().lower()
    for vocal, plana in (("á", "a"), ("é", "e"), ("í", "i"), ("ó", "o"), ("ú", "u")):
        limpio = limpio.replace(vocal, plana)
    if len(limpio) > 40:
        return False
    limpio = limpio.rstrip(".!?,; ")
    frases = (
        "si",
        "confirmo",
        "confirma",
        "confirmado",
        "adelante",
        "dale",
        "va",
        "asi mero",
        "ok",
        "de acuerdo",
        "correcto",
        "hazlo",
        "registralo",
    )
    return any(
        limpio == frase or (frase != "si" and limpio.startswith(frase + " "))
        for frase in frases
    )


# -- Notas para el modelo ------------------------------------------------------

_NOTA_UNA_HERRAMIENTA = (
    "[Nota del sistema: mandaste varias herramientas en una respuesta. "
    "Mandá una sola; si son varias acciones, usá la herramienta lote.]"
)
_NOTA_SIN_PENDIENTE = (
    "[Nota del sistema: no hay propuesta pendiente. Llamá crear, "
    "actualizar o lote con los datos, no digas que no hay propuesta.]"
)
_NOTA_CONFIRMA_SIN_PENDIENTE = (
    "[Nota del sistema: el usuario confirmó, pero no hay propuesta pendiente. "
    "Si tu mensaje anterior pedía confirmación, llamá ahora crear, actualizar "
    "o lote con esos datos. Si no, preguntale qué necesita.]"
)
_NOTA_RESPONDER = (
    "Respondé ahora al usuario con los resultados que ya tenés. No llames herramientas."
)


def _nota_resultado(nombre_herramienta, propuesta, error):
    resultado = error or propuesta.detalle
    return (
        f"Resultado de {nombre_herramienta}: {resultado}\n\nContinuá. Si ya podés "
        "proponer la acción, hacelo; si falta un dato, preguntalo. "
        "No repitas la misma consulta."
    )


def _nota_corregir(error):
    return (
        f"La acción no se pudo validar: {error}. Corregí los datos y llamá "
        "otra vez la herramienta. No muestres este error al usuario."
    )


def _nota_pendiente(resumen):
    return (
        "[Nota del sistema: hay una propuesta pendiente: "
        f"{resumen}. Si el usuario la confirma, llamá confirmar_pendiente. "
        "Si la corrige o la rechaza, actuá en consecuencia.]"
    )
