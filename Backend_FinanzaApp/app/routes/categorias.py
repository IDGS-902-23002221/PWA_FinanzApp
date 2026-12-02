from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.services import categoria_service
from app.utils.respuestas import error

categorias_bp = Blueprint("categorias", __name__)


@categorias_bp.get("/carteras/<int:idCartera>/categorias")
@jwt_required()
def listar(idCartera):
    payload, status = categoria_service.listar(
        idCartera,
        tipo=request.args.get("tipo"),
    )
    return jsonify(payload), status


@categorias_bp.post("/carteras/<int:idCartera>/categorias")
@jwt_required()
def crear(idCartera):
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return error("El cuerpo debe ser un objeto JSON.")
    payload, status = categoria_service.crear(idCartera, datos)
    return jsonify(payload), status
