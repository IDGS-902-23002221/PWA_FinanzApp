from flask import jsonify


def error(mensaje, status=400):
    return jsonify({"ok": False, "mensaje": mensaje}), status
