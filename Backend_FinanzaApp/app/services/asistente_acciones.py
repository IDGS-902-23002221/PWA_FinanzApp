"""Despacho de herramientas del asistente. Sin lógica propia."""

from app.services import asistente_cambios as cambios
from app.services import asistente_consultas as consultas

VALIDAR = {
    "consultar": consultas.consultar,
    "reporte": consultas.reporte,
    "calcular": consultas.calcular,
    "crear": cambios.crear,
    "actualizar": cambios.actualizar,
    "cambiar_estado": cambios.cambiar_estado,
    "eliminar": cambios.eliminar,
    "lote": cambios.lote,
}


def validar(herramienta, args):
    if not isinstance(args, dict):
        return None, "No pude entender los datos de esa acción."
    validador = VALIDAR.get(herramienta)
    if validador is None:
        return None, f"No existe la herramienta {herramienta}."
    return validador(args)


def ejecutar(herramienta, args):
    return cambios.ejecutar(herramienta, args)
