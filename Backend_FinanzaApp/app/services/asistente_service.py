import re
import threading
import time
import uuid

# shortcut: hilos y propuestas viven en memoria del proceso. Migrar a tabla
# cuando se despliegue con más de una réplica o se necesite historial permanente.
_HILOS = {}
_PROPUESTAS = {}
_BLOQUEO = threading.Lock()

EXPIRACION_PROPUESTA_SEG = 900
MENSAJES_PARA_SUGERIR_CHAT_NUEVO = 30
MAX_TEXTO = 1000

_PATRON_MONTO = re.compile(r"\$?\s*(\d[\d,]*\.?\d*)")
_PALABRAS_SOPORTE = ("ticket", "reporte", "falla", "error", "ayuda", "soporte")
_PALABRAS_REPORTE = (
    "balance",
    "resumen",
    "saldo",
    "cuánto",
    "cuanto",
    "gasté",
    "gaste",
)


def listar_hilos(usuario_id):
    with _BLOQUEO:
        hilos = list(_HILOS.get(usuario_id, {}).values())
    hilos.sort(key=lambda hilo: hilo["modificadoEn"], reverse=True)
    datos = [{"id": hilo["id"], "titulo": hilo["titulo"]} for hilo in hilos[:20]]
    return {"ok": True, "data": datos, "mensaje": "Hilos obtenidos."}, 200


def obtener_historial(usuario_id, hilo_id):
    if not hilo_id:
        return {"ok": False, "mensaje": "El hilo no existe."}, 404
    with _BLOQUEO:
        hilo = _HILOS.get(usuario_id, {}).get(str(hilo_id))
        mensajes = list(hilo["mensajes"]) if hilo else None
    if hilo is None:
        return {"ok": False, "mensaje": "El hilo no existe."}, 404
    return {"ok": True, "data": mensajes, "mensaje": "Historial obtenido."}, 200


def eliminar_hilo(usuario_id, hilo_id):
    if not hilo_id:
        return {"ok": False, "mensaje": "El hilo no existe."}, 404
    with _BLOQUEO:
        hilos = _HILOS.get(usuario_id, {})
        if str(hilo_id) not in hilos:
            return {"ok": False, "mensaje": "El hilo no existe."}, 404
        del hilos[str(hilo_id)]
    return {"ok": True, "data": {"hiloId": hilo_id}, "mensaje": "Chat eliminado."}, 200


def conversar(usuario_id, texto, hilo_id=None):
    limpio = texto.strip() if isinstance(texto, str) else ""
    if not limpio:
        return {"ok": False, "mensaje": "El mensaje está vacío."}, 400
    if len(limpio) > MAX_TEXTO:
        return {"ok": False, "mensaje": "El mensaje admite hasta 1000 caracteres."}, 400

    with _BLOQUEO:
        hilos = _HILOS.setdefault(usuario_id, {})
        if hilo_id and str(hilo_id) in hilos:
            hilo = hilos[str(hilo_id)]
        else:
            hilo = {
                "id": uuid.uuid4().hex,
                "titulo": _titulo(limpio),
                "mensajes": [],
                "modificadoEn": time.time(),
            }
            hilos[hilo["id"]] = hilo
        hilo["mensajes"].append(_mensaje("usuario", limpio))

    respuesta = _responder(hilo, limpio, usuario_id)

    with _BLOQUEO:
        hilo["mensajes"].append(respuesta)
        hilo["modificadoEn"] = time.time()

    return (
        {
            "ok": True,
            "data": {**respuesta, "hiloId": hilo["id"]},
            "mensaje": "Respuesta generada.",
        },
        200,
    )


def confirmar(usuario_id, mensaje_id, confirmar):
    if not mensaje_id:
        return {"ok": False, "mensaje": "La propuesta no existe o expiró."}, 404
    if not isinstance(confirmar, bool):
        return {"ok": False, "mensaje": "Confirma con un valor verdadero o falso."}, 400

    with _BLOQUEO:
        propuesta = _PROPUESTAS.get(str(mensaje_id))
        if propuesta is None or propuesta["usuarioId"] != usuario_id:
            return {"ok": False, "mensaje": "La propuesta no existe o expiró."}, 404
        if propuesta["expiraEn"] < time.time():
            del _PROPUESTAS[str(mensaje_id)]
            return {
                "ok": False,
                "mensaje": "La propuesta expiró. Pídela de nuevo.",
            }, 409
        del _PROPUESTAS[str(mensaje_id)]
        hilo = _HILOS.get(usuario_id, {}).get(propuesta["hiloId"])

    if hilo is None:
        return {"ok": False, "mensaje": "El hilo no existe."}, 404

    if not confirmar:
        respuesta = _mensaje(
            "asistente", "Entendido, no guardé nada. Dime qué ajustamos."
        )
    else:
        respuesta = _ejecutar(usuario_id, propuesta)

    with _BLOQUEO:
        for guardado in hilo["mensajes"]:
            if guardado.get("propuesta", {}).get("mensajeId") == str(mensaje_id):
                guardado["propuesta"] = None
        hilo["mensajes"].append(_mensaje("usuario", "Sí, confirma la propuesta."))
        hilo["mensajes"].append(respuesta)
        hilo["modificadoEn"] = time.time()

    return {"ok": True, "data": respuesta, "mensaje": "Confirmación registrada."}, 200


def _responder(hilo, texto, usuario_id):
    minusculas = texto.lower()
    if any(palabra in minusculas for palabra in _PALABRAS_SOPORTE):
        propuesta_id = uuid.uuid4().hex
        datos = {
            "asunto": _titulo(texto),
            "descripcion": texto.strip(),
            "categoria": "GENERAL",
            "prioridad": "MEDIA",
        }
        with _BLOQUEO:
            _PROPUESTAS[propuesta_id] = {
                "usuarioId": usuario_id,
                "hiloId": hilo["id"],
                "accion": "crear_ticket",
                "datos": datos,
                "expiraEn": time.time() + EXPIRACION_PROPUESTA_SEG,
            }
        detalle = f'Voy a registrar el ticket "{datos["asunto"]}". ¿Confirmas?'
        return _mensaje(
            "asistente",
            detalle,
            {"mensajeId": propuesta_id, "resumen": detalle, "estado": "pendiente"},
        )

    if "cartera" in minusculas:
        return _responder_carteras()

    monto = _extraer_monto(texto)
    if monto:
        tipo = "gasto" if _es_gasto(minusculas) else "ingreso"
        return _mensaje(
            "asistente",
            f"Anoté un {tipo} de ${monto:,.2f} MXN. "
            "Dime en qué cartera lo registro y lo guardo con tu confirmación.",
        )

    if any(palabra in minusculas for palabra in _PALABRAS_REPORTE):
        return _mensaje(
            "asistente",
            "Puedes ver tu resumen en la cartera: abre Resumen y Cierre. "
            "Si me dices la cartera, te digo qué pedir en cada pantalla.",
        )

    return _mensaje(
        "asistente",
        "Hola, soy el asistente. Puedo ayudarte a registrar tickets de soporte, "
        "guiarte con tus carteras y reportes, y anotar gastos o ingresos "
        "para guardarlos con tu confirmación.",
    )


def _responder_carteras():
    from app.services import cartera_service

    payload, status = cartera_service.listar(estado="ACTIVA")
    if status != 200 or not payload.get("ok"):
        return _mensaje(
            "asistente",
            payload.get("mensaje") or "No pude consultar tus carteras.",
        )
    carteras = payload.get("data") or []
    if not carteras:
        return _mensaje(
            "asistente",
            "No tienes carteras activas. Crea una en la pantalla Carteras.",
        )
    nombres = ", ".join(f"{c['nombre']} ({c['tipo']})" for c in carteras)
    etiqueta = "cartera activa" if len(carteras) == 1 else "carteras activas"
    return _mensaje("asistente", f"Tienes {len(carteras)} {etiqueta}: {nombres}.")


def _ejecutar(usuario_id, propuesta):
    if propuesta["accion"] != "crear_ticket":
        return _mensaje("asistente", "Esa propuesta ya no es válida.")
    from app.services import soporte_service

    payload, status = soporte_service.crear_ticket(propuesta["datos"])
    if status not in (200, 201) or not payload.get("ok"):
        return _mensaje(
            "asistente", payload.get("mensaje") or "No se pudo crear el ticket."
        )
    folio = payload["data"]["ticket"].get("idTicket")
    return _mensaje(
        "asistente", f"Listo: ticket {folio} creado. Lo ves en tus tickets de soporte."
    )


def _mensaje(rol, contenido, propuesta=None):
    return {
        "id": uuid.uuid4().hex,
        "rol": rol,
        "contenido": contenido,
        "propuesta": propuesta,
    }


def _titulo(texto):
    recorte = " ".join(texto.split())[:40]
    return recorte or "Chat nuevo"


def _extraer_monto(texto):
    coincidencia = _PATRON_MONTO.search(texto.replace(",", ""))
    if not coincidencia:
        return None
    try:
        monto = float(coincidencia.group(1))
    except ValueError:
        return None
    return monto if monto > 0 else None


def _es_gasto(minusculas):
    return any(
        palabra in minusculas for palabra in ("gasto", "gast", "compr", "pagu", "pago")
    )
