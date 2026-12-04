from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.services import invitacion_service
from app.utils.respuestas import error

invitaciones_bp = Blueprint("invitaciones", __name__)


@invitaciones_bp.post("/carteras/<int:idCartera>/invitaciones")
@jwt_required()
def generar(idCartera):
    datos = request.get_json(silent=True) or {}
    payload, status = invitacion_service.generar(idCartera, datos.get("correo"))
    return jsonify(payload), status


@invitaciones_bp.get("/carteras/<int:idCartera>/invitaciones")
@jwt_required()
def consultar(idCartera):
    payload, status = invitacion_service.consultar(idCartera)
    return jsonify(payload), status


@invitaciones_bp.post("/invitaciones/unirse")
@jwt_required()
def unirse():
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = invitacion_service.unirse(datos.get("codigo"))
    return jsonify(payload), status
