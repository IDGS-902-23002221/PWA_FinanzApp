import json
import logging
import queue
import threading
import sys

from flask import (
    Blueprint,
    Response,
    copy_current_request_context,
    jsonify,
    request,
    stream_with_context,
)
from flask_jwt_extended import current_user, jwt_required

from app.services import asistente_limite, asistente_service
from app.utils.respuestas import error

bitacora = logging.getLogger("finanzapp.asistente")
if not bitacora.handlers:
    _manejador = logging.StreamHandler(sys.stdout)
    _manejador.setFormatter(logging.Formatter("asistente: %(message)s"))
    bitacora.addHandler(_manejador)
bitacora.setLevel(logging.INFO)

asistente_bp = Blueprint("asistente", __name__, url_prefix="/asistente")


def _nombre(usuario):
    return (
        " ".join(
            parte for parte in (usuario.nombreUsuario, usuario.apaterno) if parte
        ).strip()
        or "usuario"
    )


def _limitado():
    if asistente_limite.excedido(current_user.idUsuario):
        return jsonify(
            {"ok": False, "mensaje": "Vas muy rápido. Espera un momento."}
        ), 429
    return None


@asistente_bp.get("/hilos")
@jwt_required()
def listar_hilos():
    payload, status = asistente_service.listar_hilos(current_user.idUsuario)
    return jsonify(payload), status


@asistente_bp.get("/hilos/<hilo_id>")
@jwt_required()
def obtener_historial(hilo_id):
    payload, status = asistente_service.obtener_historial(
        current_user.idUsuario, hilo_id
    )
    return jsonify(payload), status


@asistente_bp.delete("/hilos/<hilo_id>")
@jwt_required()
def eliminar_hilo(hilo_id):
    payload, status = asistente_service.eliminar_hilo(current_user.idUsuario, hilo_id)
    return jsonify(payload), status


@asistente_bp.post("/mensaje")
@jwt_required()
def enviar_mensaje():
    if (respuesta := _limitado()) is not None:
        return respuesta
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = asistente_service.conversar(
        current_user.idUsuario,
        _nombre(current_user),
        datos.get("texto"),
        datos.get("hiloId"),
    )
    return jsonify(payload), status


@asistente_bp.post("/mensaje/flujo")
@jwt_required()
def enviar_mensaje_flujo():
    if (respuesta := _limitado()) is not None:
        return respuesta
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    usuario_id = current_user.idUsuario
    nombre = _nombre(current_user)
    texto = datos.get("texto")
    hilo_id = datos.get("hiloId")

    def generar():
        cola = queue.Queue()

        def emitir(tipo, datos_evento):
            return f"event: {tipo}\ndata: {json.dumps(datos_evento, ensure_ascii=False)}\n\n"

        @copy_current_request_context
        def tarea():
            try:
                payload, status = asistente_service.conversar(
                    usuario_id, nombre, texto, hilo_id, lambda f: cola.put(("texto", f))
                )
                cola.put(("fin", (payload, status)))
            except Exception:
                bitacora.exception(
                    "Falló el flujo del asistente en el hilo %s", hilo_id
                )
                cola.put(("error", None))
            finally:
                cola.put((None, None))

        proceso = threading.Thread(target=tarea, daemon=True)
        proceso.start()
        while True:
            tipo, contenido = cola.get()
            if tipo is None:
                break
            if tipo == "texto":
                yield emitir("texto", {"fragmento": contenido})
            elif tipo == "fin":
                payload, status = contenido
                if status != 200 or not payload.get("ok"):
                    yield emitir("error", {"mensaje": payload.get("mensaje")})
                else:
                    yield emitir("fin", payload["data"])
            else:
                yield emitir("error", {"mensaje": "No se pudo completar la respuesta."})
        proceso.join()

    return Response(
        stream_with_context(generar()),
        mimetype="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@asistente_bp.post("/ticket")
@jwt_required()
def analizar_ticket():
    if (respuesta := _limitado()) is not None:
        return respuesta
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = asistente_service.analizar_ticket(
        current_user.idUsuario,
        datos.get("imagen"),
        datos.get("hiloId"),
        datos.get("cartera"),
    )
    return jsonify(payload), status


@asistente_bp.post("/confirmar")
@jwt_required()
def confirmar():
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = asistente_service.confirmar(
        current_user.idUsuario,
        datos.get("mensajeId"),
        datos.get("confirmar"),
    )
    return jsonify(payload), status
