from flask import Blueprint, jsonify, request
from flask_jwt_extended import current_user, jwt_required

from app.services import asistente_service
from app.utils.respuestas import error

asistente_bp = Blueprint("asistente", __name__, url_prefix="/asistente")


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
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = asistente_service.conversar(
        current_user.idUsuario,
        datos.get("texto"),
        datos.get("hiloId"),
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
