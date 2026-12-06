"""Resolución de carteras, categorías y formato de filas para el asistente."""

from app.services import cartera_service, categoria_service

SINONIMOS = {
    "ACTIVA": "ACTIVA",
    "ACTIVAS": "ACTIVA",
    "ACTIVO": "ACTIVA",
    "ACTIVOS": "ACTIVA",
    "ARCHIVADA": "ARCHIVADA",
    "ARCHIVADAS": "ARCHIVADA",
    "FINALIZADA": "FINALIZADA",
    "FINALIZADAS": "FINALIZADA",
    "ABIERTO": "ABIERTO",
    "ABIERTA": "ABIERTO",
    "EN_PROCESO": "EN_PROCESO",
    "ESPERA": "ESPERA",
    "RESUELTO": "RESUELTO",
    "RESUELTA": "RESUELTO",
    "CERRADO": "CERRADO",
    "CERRADA": "CERRADO",
    "ELIMINADO": "ELIMINADO",
    "ELIMINADA": "ELIMINADO",
    "PAUSADO": "PAUSADO",
    "PAUSADA": "PAUSADO",
    "CANCELADO": "CANCELADO",
    "CANCELADA": "CANCELADO",
    "INGRESO": "INGRESO",
    "INGRESOS": "INGRESO",
    "GASTO": "GASTO",
    "GASTOS": "GASTO",
    "HOGAR": "HOGAR",
    "VIAJE": "VIAJE",
    "EVENTO": "EVENTO",
    "OTRO": "OTRO",
    "TODAS": "TODAS",
    "TODOS": "TODAS",
    "TODA": "TODAS",
}

CAMPOS_FILTRO = ("estado", "estatus", "estadoPago", "tipo", "prioridad")


def cartera(valor):
    """Devuelve (id, error). Acepta id o nombre de una cartera activa."""
    if valor is None or (isinstance(valor, str) and not valor.strip()):
        return (
            None,
            "Dime en qué cartera. Puedes ver tus carteras activas en la pantalla Carteras.",
        )
    if isinstance(valor, int) and not isinstance(valor, bool):
        return valor, None
    texto = str(valor).strip()
    if texto.isdigit():
        return int(texto), None

    payload, status = cartera_service.listar(estado="ACTIVA")
    if status != 200:
        return None, "No pude consultar tus carteras."
    for item in payload.get("data") or []:
        if item.get("nombre", "").strip().lower() == texto.lower():
            return item.get("id"), None
    return (
        None,
        f'No encontré la cartera "{texto}". Revisa el nombre en la pantalla Carteras.',
    )


def categoria(cartera_id, valor):
    """Devuelve (id, error). Acepta id o nombre de categoría."""
    if valor is None or (isinstance(valor, str) and not valor.strip()):
        return None, "Dime la categoría del gasto."
    if isinstance(valor, int) and not isinstance(valor, bool):
        return valor, None
    texto = str(valor).strip()
    if texto.isdigit():
        return int(texto), None

    payload, status = categoria_service.listar(cartera_id)
    if status != 200:
        return None, "No pude consultar las categorías."
    for item in filas(payload.get("data")):
        if item.get("nombre", "").strip().lower() == texto.lower():
            return item.get("idCategoria") or item.get("id"), None
    return None, f'No encontré la categoría "{texto}".'


def normalizar_filtros(filtros):
    """Tolera minúsculas, plurales y sinónimos en estado, tipo y prioridad."""
    salida = dict(filtros)
    for clave in CAMPOS_FILTRO:
        valor = salida.get(clave)
        if isinstance(valor, str) and valor.strip():
            normal = SINONIMOS.get(valor.strip().upper())
            if normal:
                salida[clave] = normal
    return salida


def filas(datos):
    """Extrae la primera lista de objetos de una respuesta de servicio."""
    if isinstance(datos, list):
        return [fila for fila in datos if isinstance(fila, dict)]
    if isinstance(datos, dict):
        for valor in datos.values():
            if isinstance(valor, list) and valor and isinstance(valor[0], dict):
                return valor
    return []


def filtrar_texto(filas_entrada, texto, campos):
    buscado = (texto or "").strip().lower()
    if not buscado:
        return filas_entrada
    return [
        fila
        for fila in filas_entrada
        if buscado in " ".join(str(fila.get(campo) or "") for campo in campos).lower()
    ]


def ordenar(filas_entrada, orden):
    if not isinstance(orden, dict) or not orden.get("campo"):
        return filas_entrada
    campo = orden.get("campo")
    reversa = (orden.get("direccion") or "desc") == "desc"
    try:
        return sorted(
            filas_entrada,
            key=lambda fila: (fila.get(campo) is None, fila.get(campo)),
            reverse=reversa,
        )
    except TypeError:
        return filas_entrada


def id_de(fila, *claves):
    for clave in claves:
        if fila.get(clave) is not None:
            return fila[clave]
    return "?"


def resumen(entidad, fila):
    if entidad == "carteras":
        return f"#{id_de(fila, 'id')} {fila.get('nombre')} ({fila.get('tipo')}) · {fila.get('estado')}"
    if entidad == "transacciones":
        return (
            f"#{id_de(fila, 'idTransaccion', 'id')} {fila.get('fecha')} {fila.get('tipo')} "
            f"${float(fila.get('monto') or 0):,.2f} · {fila.get('descripcion') or 'sin descripción'}"
        )
    if entidad == "categorias":
        return f"#{id_de(fila, 'idCategoria', 'id')} {fila.get('nombre')} ({fila.get('tipo')})"
    if entidad == "pagos":
        return (
            f"#{id_de(fila, 'idPagoRecurrente', 'id')} {fila.get('nombre')} "
            f"${float(fila.get('monto') or 0):,.2f} "
            f"{fila.get('frecuencia')} · {fila.get('estado')}"
        )
    if entidad == "tickets":
        return f"#{fila.get('idTicket')} {fila.get('asunto')} · {fila.get('estado')}"
    return ", ".join(f"{clave}={valor}" for clave, valor in list(fila.items())[:4])
