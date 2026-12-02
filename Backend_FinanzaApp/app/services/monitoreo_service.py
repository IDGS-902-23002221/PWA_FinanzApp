"""Registros de acceso de los usuarios para el monitoreo del SLA."""

import csv
import io
import json
import math

from flask import current_app, has_app_context
from flask_jwt_extended import current_user
from werkzeug.exceptions import HTTPException

from app.observabilidad import RUTA_LOG_ACCESO

LIMITE_MAXIMO = 1000
# 2 MB cubren de sobra el límite de 1000 registros aunque las rutas crezcan.
_LECTURA_MAXIMA_BYTES = 2 * 1024 * 1024
COLUMNAS_CSV = [
    "Fecha y hora",
    "Estatus",
    "Método",
    "Ruta",
    "Usuario",
    "Duración (ms)",
]


def obtener_registros(limite=LIMITE_MAXIMO):
    if current_user.rolGlobal != "ADMIN":
        return {
            "ok": False,
            "mensaje": "Solo un administrador puede consultar el monitoreo.",
        }, 403

    registros = leer_registros(limite)
    return {
        "ok": True,
        "data": {
            "kpis": resumen(registros),
            "registros": registros,
            "total": len(registros),
        },
        "mensaje": "Registros obtenidos correctamente.",
    }, 200


def resumen(registros):
    """KPIs de salud del servicio calculados sobre los registros dados."""
    total = len(registros)
    if total == 0:
        return {
            "total": 0,
            "disponibilidad": None,
            "latenciaPromedioMs": None,
            "latenciaP95Ms": None,
            "errores5xx": 0,
            "errores4xx": 0,
            "usuariosUnicos": 0,
            "ultimoRegistroEn": None,
        }

    con_error = sum(1 for r in registros if (r["estatus"] or 0) >= 500)
    con_error_cliente = sum(1 for r in registros if 400 <= (r["estatus"] or 0) < 500)
    latencias = sorted(
        r["duracionMs"] for r in registros if r["duracionMs"] is not None
    )
    usuarios = {r["usuario"] for r in registros if r["usuario"] != "Anónimo"}
    return {
        "total": total,
        # Disponibilidad = fallas del servidor. Los 4xx se informan aparte
        # porque son errores del cliente y no una caída del servicio.
        "disponibilidad": round((total - con_error) / total * 100, 2),
        "latenciaPromedioMs": round(sum(latencias) / len(latencias), 1)
        if latencias
        else None,
        "latenciaP95Ms": latencias[
            min(len(latencias) - 1, math.ceil(len(latencias) * 0.95) - 1)
        ]
        if latencias
        else None,
        "errores5xx": con_error,
        "errores4xx": con_error_cliente,
        "usuariosUnicos": len(usuarios),
        "ultimoRegistroEn": registros[0]["fechaHora"],
    }


def leer_registros(limite=LIMITE_MAXIMO):
    try:
        texto = _final_del_archivo()
    except OSError:
        return []

    registros = []
    for linea in texto.splitlines():
        try:
            evento = json.loads(linea)
        except ValueError:
            continue
        registro = _legible(evento)
        if _es_endpoint(registro):
            registros.append(registro)
    # El archivo crece hacia abajo: los últimos son los más recientes.
    return registros[-limite:][::-1]


def generar_csv(registros):
    salida = io.StringIO()
    escritor = csv.writer(salida)
    escritor.writerow(COLUMNAS_CSV)
    for registro in registros:
        escritor.writerow(
            [
                registro["fechaHora"],
                registro["estatus"],
                registro["metodo"],
                registro["ruta"],
                registro["usuario"],
                registro["duracionMs"],
            ]
        )
    return salida.getvalue()


def _final_del_archivo():
    # Lee solo la cola del archivo para no cargar todo el log en memoria.
    with RUTA_LOG_ACCESO.open("rb") as archivo:
        archivo.seek(0, 2)
        desde = max(0, archivo.tell() - _LECTURA_MAXIMA_BYTES)
        archivo.seek(desde)
        texto = archivo.read().decode("utf-8", errors="ignore")
    if desde == 0:
        return texto
    # La primera línea puede venir cortada por el corte de bytes.
    _, _, resto = texto.partition("\n")
    return resto


def _es_endpoint(registro):
    # Fuera archivos estáticos, rutas de la SPA y el propio monitoreo: solo
    # interesan las llamadas a la API, que es lo que consume la base de datos.
    if registro["ruta"].startswith("/monitoreo"):
        return False
    if not has_app_context():
        # Sin rutas registradas no se puede distinguir la API del resto.
        return False
    try:
        endpoint, _ = current_app.url_map.bind("localhost").match(
            registro["ruta"], method=registro["metodo"] or "GET"
        )
    except HTTPException:
        return False
    return endpoint not in {"interfaz_web", "static"}


def _legible(evento):
    return {
        "fechaHora": evento.get("ts"),
        "estatus": evento.get("status"),
        "metodo": evento.get("metodo"),
        "ruta": evento.get("ruta"),
        "usuario": evento.get("usuario_id") or "Anónimo",
        "duracionMs": evento.get("duracion_ms"),
    }
