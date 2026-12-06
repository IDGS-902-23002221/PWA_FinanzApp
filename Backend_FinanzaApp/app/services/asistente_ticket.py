"""Lectura de tickets con visión: valida la imagen y construye la propuesta."""

import json
from datetime import date

from app.services import asistente_cambios as cambios
from app.services import asistente_cliente as cliente
from app.services import asistente_contexto as contexto


def leer(imagen, sesion):
    """Devuelve el ticket leído (dict) o None si no se pudo interpretar."""
    texto = cliente.completar_vision(
        contexto.INSTRUCCIONES_TICKET,
        "Lee el ticket y devuelve solo el JSON.",
        imagen,
        sesion,
    )
    return interpretar(texto) if texto else None


def interpretar(texto):
    limpio = texto.strip().strip("`")
    if limpio.lower().startswith("json"):
        limpio = limpio[4:]
    inicio, fin = limpio.find("{"), limpio.rfind("}")
    if inicio < 0 or fin <= inicio:
        return None
    try:
        leido = json.loads(limpio[inicio : fin + 1])
    except ValueError:
        return None
    return _normalizar(leido)


def propuesta(leido, cartera_id, imagen=None):
    return cambios.propuesta_ticket(leido, cartera_id, imagen)


def intro(leido):
    lineas = [
        f"- {p['nombre']} x{p['cantidad']:g} ${p['precio']:,.2f}"
        for p in leido["productos"][:8]
    ]
    detalle = "\n".join(lineas)
    return (
        f"Detecté un {leido['tipo'].lower()} de ${leido['total']:,.2f} MXN en "
        f"{leido['comercio']}." + (f"\n{detalle}" if detalle else "")
    )


def _normalizar(leido):
    if not isinstance(leido, dict):
        return None
    tipo = str(leido.get("tipo") or "").strip().upper()
    if tipo not in ("INGRESO", "GASTO"):
        return None
    try:
        total = float(leido.get("total"))
    except (TypeError, ValueError):
        return None
    if total <= 0:
        return None

    productos = []
    for item in leido.get("productos") or []:
        if not isinstance(item, dict) or not item.get("nombre"):
            continue
        try:
            cantidad = float(item.get("cantidad") or 1)
            precio = float(item.get("precio") or 0)
        except (TypeError, ValueError):
            continue
        productos.append(
            {"nombre": str(item["nombre"])[:80], "cantidad": cantidad, "precio": precio}
        )

    fecha = leido.get("fecha")
    if fecha:
        try:
            date.fromisoformat(str(fecha))
            fecha = str(fecha)
        except ValueError:
            fecha = None

    return {
        "tipo": tipo,
        "total": total,
        "comercio": str(leido.get("comercio") or "Ticket")[:120],
        "fecha": fecha,
        "productos": productos[:30],
    }
