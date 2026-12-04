from flask import Blueprint, Response, jsonify, request
from flask_jwt_extended import jwt_required

from app.services import monitoreo_service

monitoreo_bp = Blueprint("monitoreo", __name__, url_prefix="/monitoreo")

LIMITE_POR_DEFECTO = 200


@monitoreo_bp.get("/registros")
@jwt_required()
def listar_registros():
    limite = request.args.get("limite", type=int)
    if limite is None:
        limite = LIMITE_POR_DEFECTO
    limite = max(1, min(limite, monitoreo_service.LIMITE_MAXIMO))
    payload, status = monitoreo_service.obtener_registros(limite)
    return jsonify(payload), status


@monitoreo_bp.get("/registros.csv")
@jwt_required()
def exportar_registros():
    payload, status = monitoreo_service.obtener_registros(
        monitoreo_service.LIMITE_MAXIMO
    )
    if status != 200:
        return jsonify(payload), status

    # El BOM hace que Excel abra el archivo con los acentos correctos.
    csv_texto = "\ufeff" + monitoreo_service.generar_csv(payload["data"]["registros"])
    return Response(
        csv_texto,
        mimetype="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="registros-monitoreo.csv"'
        },
    )
