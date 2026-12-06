"""Herramientas de escritura del asistente: validan y proponen; ejecutan al confirmar."""

import json
from datetime import date

from app.services import asistente_herramientas as herramientas
from app.services import asistente_resolver as resolver
from app.services import cartera_service, categoria_service, pago_service
from app.services import soporte_service, transaccion_service
from app.services.asistente_propuesta import Propuesta

METODOS_PAGO = {"EFECTIVO", "TARJETA", "TRANSFERENCIA"}
TIPOS_CARTERA = {"HOGAR", "VIAJE", "EVENTO", "OTRO"}
CATEGORIAS_TICKET = {"GENERAL", "CUENTA", "CARTERA", "PAGOS", "ERROR", "OTRO"}
PRIORIDADES_TICKET = {"BAJA", "MEDIA", "ALTA", "URGENTE"}
FRECUENCIAS = {"DIARIO", "SEMANAL", "QUINCENAL", "MENSUAL", "ANUAL"}

ESTADOS_VALIDOS = {
    "carteras": {
        "inactivar": "Inactivar cartera",
        "reactivar": "Reactivar cartera",
        "finalizar": "Finalizar cartera",
    },
    "pagos": {
        "pausar": "Pausar pago",
        "reactivar": "Reactivar pago",
        "marcar_hecho": "Registrar pago hecho",
    },
}


def crear(args):
    entidad = _entidad(args)
    datos = args.get("datos")
    if entidad not in herramientas.ESCRITURA_ENTIDADES or not isinstance(datos, dict):
        return None, f'No puedo crear "{entidad}".'
    return _CREAR[entidad](datos)


def actualizar(args):
    entidad = _entidad(args)
    datos = args.get("datos")
    if entidad not in _NORMALIZAR or not isinstance(datos, dict):
        return None, "Puedo actualizar transacciones, tickets, pagos y carteras."
    if not datos:
        return None, "No mandaste campos para actualizar."
    try:
        rid = int(args.get("id"))
    except (TypeError, ValueError):
        return None, "Necesito el id del registro. Primero búscalo con consultar."

    cuerpo, error = _NORMALIZAR[entidad](args, datos)
    if error:
        return None, error
    detalle = f"Editar {entidad} #{rid}: " + ", ".join(
        f"{clave}={valor}" for clave, valor in list(cuerpo.items())[:5]
    )
    return Propuesta(
        "Actualizar registro", detalle, {"entidad": entidad, "id": rid, "datos": cuerpo}
    ), None


def eliminar(args):
    entidad = _entidad(args)
    if entidad not in _ELIMINAR:
        return None, "Solo puedo eliminar transacciones, tickets y pagos."
    return _id(
        args, "Eliminar registro", f"Se dará de baja {entidad}", {"entidad": entidad}
    )


def cambiar_estado(args):
    entidad = _entidad(args)
    accion = _texto(args.get("accion"))
    if entidad not in ESTADOS_VALIDOS or accion not in ESTADOS_VALIDOS[entidad]:
        return None, "Esa acción no es válida para esa entidad."
    return _id(
        args,
        ESTADOS_VALIDOS[entidad][accion],
        f"{ESTADOS_VALIDOS[entidad][accion]} #{args.get('id')}",
        {"entidad": entidad, "accion": accion},
    )


def lote(args):
    operaciones = args.get("operaciones")
    if not operaciones:
        return None, "El lote está vacío. Manda una o más operaciones."
    if len(operaciones) > 10:
        return None, "El lote admite máximo 10 operaciones."

    validadas, lineas = [], []
    for numero, operacion in enumerate(operaciones, 1):
        if not isinstance(operacion, dict):
            return None, f"La operación {numero} no es válida."
        herramienta = _texto(operacion.get("herramienta"))
        sub = {
            "entidad": operacion.get("entidad"),
            "datos": operacion.get("datos") or {},
        }
        if operacion.get("id") is not None:
            sub["id"] = operacion.get("id")
        if operacion.get("accion"):
            sub["accion"] = operacion.get("accion")

        validador = {
            "crear": crear,
            "actualizar": actualizar,
            "cambiar_estado": cambiar_estado,
            "eliminar": eliminar,
        }.get(herramienta)
        if validador is None:
            return None, f"La operación {numero} no trae herramienta válida."
        propuesta, error = validador(sub)
        if propuesta is None:
            return None, f"Operación {numero}: {error}"
        validadas.append({"herramienta": herramienta, "args": propuesta.args})
        lineas.append(f"{numero}. {propuesta.detalle_guardado()}")

    return Propuesta(
        f"Lote de {len(validadas)} acciones",
        "\n".join(lineas),
        {"herramienta": "lote", "operaciones": validadas},
    ), None


def propuesta_ticket(leido, cartera_id, imagen=None):
    """Arma la transacción a partir del ticket leído por visión."""
    productos = leido.get("productos") or []
    partes = ", ".join(f"{p['nombre']} x{p['cantidad']:g}" for p in productos[:6])
    descripcion = (leido.get("comercio") or "Ticket").strip()
    if partes:
        descripcion = f"{descripcion}: {partes}"

    datos = {
        "cartera": cartera_id,
        "tipo": leido["tipo"],
        "monto": leido["total"],
        "fecha": leido.get("fecha") or date.today().isoformat(),
        "descripcion": descripcion[:500],
    }
    if leido["tipo"] == "GASTO":
        datos["categoria"] = "Otros"
    propuesta, error = _crear_transaccion(datos)
    if propuesta is None:
        return None, error
    if imagen:
        propuesta.args.setdefault("datos", {})["comprobanteBase64"] = imagen
    return Propuesta(
        propuesta.titulo, f"{propuesta.detalle} {descripcion[:200]}", propuesta.args
    ), None


# -- Ejecución aprobada --------------------------------------------------------


def ejecutar(herramienta, args):
    if not isinstance(args, dict):
        return False, "", "Esa acción no se puede ejecutar."
    ejecutor = {
        "crear": _insertar,
        "actualizar": _editar,
        "cambiar_estado": _cambiar,
        "eliminar": _borrar,
        "lote": _ejecutar_lote,
    }.get(herramienta)
    if ejecutor is None:
        return False, "", "Esa acción no se puede ejecutar."
    return ejecutor(args)


def _insertar(args):
    entidad = _entidad(args)
    datos = dict(args.get("datos") or {})
    if entidad == "transacciones":
        payload, status = transaccion_service.crear(args["carteraId"], datos)
    elif entidad == "tickets":
        payload, status = soporte_service.crear_ticket(datos)
    elif entidad == "carteras":
        payload, status = cartera_service.crear(datos)
    elif entidad == "pagos":
        payload, status = pago_service.crear(datos)
    elif entidad == "categorias":
        payload, status = categoria_service.crear(args["carteraId"], datos)
    else:
        return False, "", "Esa acción no se puede ejecutar."

    ok, texto = _resultado(payload, status)
    if ok and entidad == "transacciones":
        url = ((payload.get("data") or {}).get("transaccion") or {}).get(
            "comprobanteUrl"
        )
        if url:
            texto += " La foto del ticket quedó guardada como comprobante."
    return ok, texto, None if ok else texto


def _editar(args):
    entidad, rid = _entidad(args), args.get("id")
    datos = dict(args.get("datos") or {})
    servicios = {
        "transacciones": transaccion_service.actualizar,
        "tickets": soporte_service.editar_ticket,
        "pagos": pago_service.editar,
        "carteras": cartera_service.editar,
    }
    if entidad not in servicios:
        return False, "", "Esa acción no se puede ejecutar."
    payload, status = servicios[entidad](rid, datos)
    ok, texto = _resultado(payload, status)
    return ok, texto, None if ok else texto


def _cambiar(args):
    entidad, rid, accion = _entidad(args), args.get("id"), _texto(args.get("accion"))
    if entidad == "carteras":
        servicio = {
            "inactivar": cartera_service.inactivar,
            "reactivar": cartera_service.reactivar,
            "finalizar": cartera_service.finalizar,
        }.get(accion)
        if servicio is None:
            return False, "", "Esa acción no es válida para una cartera."
        payload, status = servicio(rid)
    elif entidad == "pagos":
        if accion == "marcar_hecho":
            payload, status = pago_service.marcar_hecho(rid, {})
        elif accion in ("pausar", "reactivar"):
            estado = "PAUSADO" if accion == "pausar" else "ACTIVO"
            payload, status = pago_service.editar(rid, {"estado": estado})
        else:
            return False, "", "Esa acción no es válida para un pago."
    else:
        return False, "", "Esa acción no se puede ejecutar."
    ok, texto = _resultado(payload, status)
    return ok, texto, None if ok else texto


def _borrar(args):
    entidad, rid = _entidad(args), args.get("id")
    servicios = {
        "transacciones": transaccion_service.eliminar,
        "tickets": soporte_service.eliminar_ticket,
        "pagos": pago_service.eliminar,
    }
    if entidad not in servicios:
        return False, "", "Esa acción no se puede ejecutar."
    payload, status = servicios[entidad](rid)
    ok, texto = _resultado(payload, status)
    return ok, texto, None if ok else texto


def _ejecutar_lote(args):
    resultados = []
    for operacion in args.get("operaciones") or []:
        herramienta = operacion.get("herramienta")
        sub = operacion.get("args")
        if isinstance(sub, str):
            try:
                sub = json.loads(sub)
            except ValueError:
                return False, "\n".join(resultados), "Operación ilegible."
        ok, texto, error = ejecutar(herramienta, sub if isinstance(sub, dict) else {})
        resultados.append(texto if ok else f"No se pudo: {error}")
        if not ok:
            return False, "\n".join(resultados), error
    return True, "\n".join(resultados), None


# -- Validadores por entidad ---------------------------------------------------


def _crear_transaccion(datos):
    cartera_id, error = resolver.cartera(datos.get("cartera"))
    if error:
        return None, error

    tipo = _texto(datos.get("tipo")).upper()
    if tipo not in ("INGRESO", "GASTO"):
        return None, "El tipo debe ser INGRESO o GASTO."
    monto, error = _monto(datos.get("monto"))
    if error:
        return None, error
    fecha, error = _fecha(datos.get("fecha") or date.today().isoformat())
    if error:
        return None, error

    cuerpo = {"tipo": tipo, "monto": monto, "fecha": fecha}
    if tipo == "GASTO":
        categoria_id, error = resolver.categoria(cartera_id, datos.get("categoria"))
        if error:
            return None, error
        cuerpo["categoriaId"] = categoria_id
    metodo, error = _metodo_pago(datos.get("metodoPago"))
    if error:
        return None, error
    if metodo:
        cuerpo["metodoPago"] = metodo
    if datos.get("descripcion"):
        cuerpo["descripcion"] = str(datos["descripcion"]).strip()

    return Propuesta(
        "Registrar transacción",
        f"{tipo} de ${monto:,.2f} MXN el {fecha}.",
        {"entidad": "transacciones", "carteraId": cartera_id, "datos": cuerpo},
    ), None


def _crear_ticket(datos):
    asunto = str(datos.get("asunto") or "").strip()
    descripcion = str(datos.get("descripcion") or "").strip()
    if not asunto:
        return None, "El asunto es obligatorio."
    if len(asunto) > 150:
        return None, "El asunto admite hasta 150 caracteres."
    if not descripcion:
        return None, "La descripción es obligatoria."
    if len(descripcion) > 3000:
        return None, "La descripción admite hasta 3000 caracteres."
    categoria = _texto(datos.get("categoria") or "GENERAL").upper()
    if categoria not in CATEGORIAS_TICKET:
        return None, "La categoría del ticket no es válida."
    prioridad = _texto(datos.get("prioridad") or "MEDIA").upper()
    if prioridad not in PRIORIDADES_TICKET:
        return None, "La prioridad del ticket no es válida."

    cuerpo = {
        "asunto": asunto,
        "descripcion": descripcion,
        "categoria": categoria,
        "prioridad": prioridad,
    }
    return Propuesta(
        "Crear ticket", f'Ticket "{asunto}".', {"entidad": "tickets", "datos": cuerpo}
    ), None


def _crear_cartera(datos):
    nombre = str(datos.get("nombre") or "").strip()
    if not nombre:
        return None, "El nombre de la cartera es obligatorio."
    tipo = _texto(datos.get("tipo")).upper()
    if tipo not in TIPOS_CARTERA:
        return None, "El tipo debe ser HOGAR, VIAJE, EVENTO u OTRO."

    cuerpo = {"nombre": nombre, "tipo": tipo}
    if datos.get("descripcion"):
        cuerpo["descripcion"] = str(datos["descripcion"]).strip()
    if datos.get("presupuestoInicial") is not None:
        try:
            cuerpo["presupuestoInicial"] = float(datos["presupuestoInicial"])
        except (TypeError, ValueError):
            return None, "El presupuesto debe ser un número."
    for clave in ("fechaInicio", "fechaFin"):
        if datos.get(clave):
            fecha, error = _fecha(datos[clave])
            if error:
                return None, error
            cuerpo[clave] = fecha

    return Propuesta(
        "Crear cartera",
        f'Cartera "{nombre}" ({tipo}).',
        {"entidad": "carteras", "datos": cuerpo},
    ), None


def _crear_pago(datos):
    cartera_id, error = resolver.cartera(datos.get("cartera"))
    if error:
        return None, error
    nombre = str(datos.get("nombre") or "").strip()
    if not nombre:
        return None, "El nombre del pago es obligatorio."
    monto, error = _monto(datos.get("monto"))
    if error:
        return None, error
    frecuencia = _texto(datos.get("frecuencia")).upper()
    if frecuencia not in FRECUENCIAS:
        return (
            None,
            "La frecuencia debe ser DIARIO, SEMANAL, QUINCENAL, MENSUAL o ANUAL.",
        )
    if not datos.get("fechaInicio"):
        return None, "La fecha de inicio es obligatoria (aaaa-MM-dd)."
    fecha, error = _fecha(datos["fechaInicio"])
    if error:
        return None, "La fecha de inicio debe tener formato aaaa-MM-dd."

    cuerpo = {
        "carteraId": cartera_id,
        "nombre": nombre,
        "monto": monto,
        "frecuencia": frecuencia,
        "fechaInicio": fecha,
    }
    if datos.get("descripcion"):
        cuerpo["descripcion"] = str(datos["descripcion"]).strip()
    return Propuesta(
        "Crear pago recurrente",
        f'"{nombre}" de ${monto:,.2f} {frecuencia}.',
        {"entidad": "pagos", "datos": cuerpo},
    ), None


def _crear_categoria(datos):
    cartera_id, error = resolver.cartera(datos.get("cartera"))
    if error:
        return None, error
    nombre = str(datos.get("nombre") or "").strip()
    if not nombre:
        return None, "El nombre de la categoría es obligatorio."
    tipo = _texto(datos.get("tipo") or "AMBOS").upper()
    if tipo not in ("INGRESO", "GASTO", "AMBOS"):
        return None, "El tipo debe ser INGRESO, GASTO o AMBOS."
    return Propuesta(
        "Crear categoría",
        f'Categoría "{nombre}" ({tipo}).',
        {
            "entidad": "categorias",
            "carteraId": cartera_id,
            "datos": {"nombre": nombre, "tipo": tipo},
        },
    ), None


def _actualizar_transaccion(args, datos):
    cuerpo = dict(datos)
    if "monto" in cuerpo:
        monto, error = _monto(cuerpo["monto"])
        if error:
            return None, error
        cuerpo["monto"] = monto
    if cuerpo.get("fecha"):
        fecha, error = _fecha(cuerpo["fecha"])
        if error:
            return None, error
        cuerpo["fecha"] = fecha
    if cuerpo.get("tipo"):
        cuerpo["tipo"] = _texto(cuerpo["tipo"]).upper()
        if cuerpo["tipo"] not in ("INGRESO", "GASTO"):
            return None, "El tipo debe ser INGRESO o GASTO."
    if "metodoPago" in cuerpo:
        metodo, error = _metodo_pago(cuerpo.get("metodoPago"))
        if error:
            return None, error
        cuerpo["metodoPago"] = metodo

    categoria = cuerpo.pop("categoria", None)
    if categoria:
        cartera_texto = cuerpo.pop("cartera", None) or args.get("cartera")
        cartera_id, error = resolver.cartera(cartera_texto)
        if error:
            return None, error
        categoria_id, error = resolver.categoria(cartera_id, categoria)
        if error:
            return None, error
        cuerpo["categoriaId"] = categoria_id
    return cuerpo, None


def _actualizar_cartera(_args, datos):
    cuerpo = dict(datos)
    if "tipo" in cuerpo:
        cuerpo["tipo"] = _texto(cuerpo["tipo"]).upper()
    if "presupuestoInicial" in cuerpo:
        try:
            cuerpo["presupuestoInicial"] = float(cuerpo["presupuestoInicial"])
        except (TypeError, ValueError):
            return None, "El presupuesto debe ser un número."
    for campo in ("fechaInicio", "fechaFin"):
        if cuerpo.get(campo):
            fecha, error = _fecha(cuerpo[campo])
            if error:
                return None, error
            cuerpo[campo] = fecha
    return cuerpo, None


def _sin_cambios(_args, datos):
    return dict(datos), None


_NORMALIZAR = {
    "transacciones": _actualizar_transaccion,
    "carteras": _actualizar_cartera,
    "tickets": _sin_cambios,
    "pagos": _sin_cambios,
}


def _id(args, titulo, descripcion, extra):
    try:
        rid = int(args.get("id"))
    except (TypeError, ValueError):
        return None, "Necesito el id del registro. Primero búscalo con consultar."
    return Propuesta(titulo, f"{descripcion} #{rid}.", {"id": rid, **extra}), None


# -- Utilidades ----------------------------------------------------------------


def _resultado(payload, status):
    if status in (200, 201) and payload.get("ok"):
        return True, payload.get("mensaje") or "Listo."
    return False, payload.get("mensaje") or "No se pudo ejecutar la acción."


def _monto(valor):
    try:
        monto = float(valor or 0)
    except (TypeError, ValueError):
        return None, "El monto debe ser un número mayor a 0."
    if monto <= 0:
        return None, "El monto debe ser un número mayor a 0."
    return monto, None


def _fecha(valor):
    try:
        date.fromisoformat(str(valor))
    except ValueError:
        return None, "La fecha debe tener formato aaaa-MM-dd."
    return str(valor), None


def _metodo_pago(valor):
    if valor is None or valor == "":
        return None, None
    metodo = str(valor).strip().upper()
    if metodo not in METODOS_PAGO:
        return None, "El método de pago debe ser EFECTIVO, TARJETA o TRANSFERENCIA."
    return metodo, None


def _texto(valor):
    return valor.strip().lower() if isinstance(valor, str) else ""


def _entidad(args):
    return _texto(args.get("entidad"))


_CREAR = {
    "transacciones": _crear_transaccion,
    "tickets": _crear_ticket,
    "carteras": _crear_cartera,
    "pagos": _crear_pago,
    "categorias": _crear_categoria,
}

_ELIMINAR = {"transacciones", "tickets", "pagos"}
