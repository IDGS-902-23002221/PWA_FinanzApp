"""Capa de datos del asistente: valida herramientas y ejecuta escrituras confirmadas.

Reutiliza los servicios existentes (misma validación que los controladores).
"""

import ast
import json
from datetime import date

from app.services import asistente_herramientas as H
from app.services import cartera_service, categoria_service, pago_service
from app.services import reporte_service, soporte_service, transaccion_service

METODOS_PAGO = {"EFECTIVO", "TARJETA", "TRANSFERENCIA"}
TIPOS_CARTERA = {"HOGAR", "VIAJE", "EVENTO", "OTRO"}
CATEGORIAS_TICKET = {"GENERAL", "CUENTA", "CARTERA", "PAGOS", "ERROR", "OTRO"}
PRIORIDADES_TICKET = {"BAJA", "MEDIA", "ALTA", "URGENTE"}


def validar(herramienta, args, hilo_id=None):
    """Valida una llamada del modelo. Devuelve (propuesta|None, error|None)."""
    if not isinstance(args, dict):
        return None, "No pude entender los datos de esa acción."
    try:
        if herramienta == "consultar":
            return _consultar(args)
        if herramienta == "reporte":
            return _reporte(args)
        if herramienta == "calcular":
            return _calcular(args)
        if herramienta == "crear":
            return _crear(args)
        if herramienta == "actualizar":
            return _actualizar(args)
        if herramienta == "cambiar_estado":
            return _cambiar_estado(args)
        if herramienta == "eliminar":
            return _eliminar(args)
        if herramienta == "lote":
            return _lote(args)
        if herramienta == "confirmar_pendiente":
            return _confirmar_pendiente(hilo_id)
        return None, f"No existe la herramienta {herramienta}."
    except Exception:
        return (
            None,
            "No pude entender los datos de esa acción. Revísalos e intenta de nuevo.",
        )


def ejecutar(herramienta, args_json):
    """Ejecuta una propuesta ya confirmada. Devuelve (ok, texto, error)."""
    try:
        args = json.loads(args_json or "{}")
    except ValueError:
        args = {}
    if not isinstance(args, dict):
        return False, "", "Esa acción no se puede ejecutar."
    try:
        if herramienta == "lote":
            return _ejecutar_lote(args)
        if herramienta == "crear":
            return _insertar(args.get("entidad") or "", args)
        if herramienta == "actualizar":
            return _actualizar_directo(args)
        if herramienta == "cambiar_estado":
            return _estado_directo(args)
        if herramienta == "eliminar":
            return _eliminar_directo(args)
        return False, "", "Esa acción no se puede ejecutar."
    except Exception:
        return False, "", "No se pudo ejecutar la acción."


def _propuesta(titulo, detalle, args):
    return {
        "titulo": titulo,
        "detalle": detalle,
        "args_json": json.dumps(args, ensure_ascii=False),
    }


# -- Lecturas ---------------------------------------------------------------


def _consultar(args):
    entidad = (args.get("entidad") or "").strip().lower()
    if entidad not in H.ENTIDADES:
        return None, f'No puedo consultar "{entidad}".'
    filtros = args.get("filtros") or {}
    if not isinstance(filtros, dict):
        filtros = {}
    filtros = _normalizar_filtros(filtros)
    try:
        limite = max(1, min(50, int(args.get("limite") or 20)))
    except (TypeError, ValueError):
        return None, "El límite debe ser un número entre 1 y 50."
    orden = args.get("orden") or {}

    if entidad == "carteras":
        estado = filtros.get("estado") or "ACTIVA"
        estados = (
            ["ACTIVA", "ARCHIVADA", "FINALIZADA"]
            if estado in ("TODAS", "TODOS")
            else [estado]
        )
        filas = []
        for uno in estados:
            payload, status = cartera_service.listar(
                estado=uno,
                tipo=(filtros.get("tipo") or ""),
                busqueda=(filtros.get("texto") or filtros.get("nombre") or ""),
            )
            if status != 200:
                return None, payload.get("mensaje") or "No pude consultar las carteras."
            filas.extend(_extraer(payload.get("data")))
    elif entidad == "transacciones":
        cartera_id, error = _resolver_cartera(filtros.get("cartera"))
        if error:
            return None, error
        fecha = filtros.get("fecha") or {}
        rango = fecha if isinstance(fecha, dict) else {}
        payload, status = transaccion_service.listar(
            cartera_id,
            pagina="1",
            por_pagina=str(min(limite, 100)),
            desde=rango.get("desde"),
            hasta=rango.get("hasta"),
        )
        if status != 200:
            return None, payload.get(
                "mensaje"
            ) or "No pude consultar las transacciones."
        filas = _extraer(payload.get("data"))
        filas = _filtrar_filas(filas, filtros, ("tipo", "descripcion"))
        if filtros.get("tipo"):
            filas = [f for f in filas if f.get("tipo") == filtros["tipo"]]
        if filtros.get("categoria"):
            buscada = str(filtros["categoria"]).lower()
            filas = [
                f
                for f in filas
                if buscada
                in str((f.get("categoria") or {}).get("nombre") or "").lower()
            ]
    elif entidad == "categorias":
        cartera_id, error = _resolver_cartera(filtros.get("cartera"))
        if error:
            return None, error
        payload, status = categoria_service.listar(cartera_id, tipo=filtros.get("tipo"))
        if status != 200:
            return None, payload.get("mensaje") or "No pude consultar las categorías."
        filas = _extraer(payload.get("data"))
        filas = _filtrar_filas(filas, filtros, ("nombre",))
    elif entidad == "pagos":
        cartera_id = None
        if filtros.get("cartera"):
            cartera_id, error = _resolver_cartera(filtros.get("cartera"))
            if error:
                return None, error
        payload, status = pago_service.listar(
            cartera_id=cartera_id,
            estado=filtros.get("estado") or filtros.get("estadoPago"),
            pagina="1",
            por_pagina=str(min(limite, 100)),
        )
        if status != 200:
            return None, payload.get("mensaje") or "No pude consultar los pagos."
        filas = _extraer(payload.get("data"))
        filas = _filtrar_filas(filas, filtros, ("nombre",))
    else:
        payload, status = soporte_service.listar_tickets(
            estado=filtros.get("estado") or filtros.get("estatus"),
            categoria=filtros.get("categoria"),
            prioridad=filtros.get("prioridad"),
            busqueda=filtros.get("texto") or filtros.get("asunto"),
            por_pagina=str(min(limite, 100)),
        )
        if status != 200:
            return None, payload.get("mensaje") or "No pude consultar los tickets."
        filas = _extraer(payload.get("data"))

    filas = _ordenar(filas, orden)
    total = len(filas)
    filas = filas[:limite]
    if not filas:
        return _propuesta("Consulta", "Sin resultados con esos filtros.", {}), None
    lineas = [f"- {_resumen_fila(entidad, f)}" for f in filas]
    detalle = f"{total} resultado(s):\n" + "\n".join(lineas)
    return _propuesta("Consulta", detalle, {}), None


def _reporte(args):
    cartera_id, error = _resolver_cartera(args.get("cartera"))
    if error:
        return None, error
    payload, status = reporte_service.vista_previa(
        cartera_id=str(cartera_id),
        tipo=args.get("tipo"),
        fecha_inicio=args.get("desde"),
        fecha_fin=args.get("hasta"),
    )
    if status != 200:
        return None, payload.get("mensaje") or "No pude generar el reporte."
    datos = payload.get("data") or {}
    partes = []
    for clave, valor in datos.items():
        if isinstance(valor, (int, float)):
            partes.append(f"{clave}: ${valor:,.2f}")
        elif isinstance(valor, str) and len(valor) < 60:
            partes.append(f"{clave}: {valor}")
    detalle = "; ".join(partes[:12]) or "Reporte generado sin indicadores."
    return _propuesta("Reporte", detalle, {}), None


def _calcular(args):
    expresion = (args.get("expresion") or "").strip()
    if not expresion:
        return None, "Dime la operación que quieres calcular."
    try:
        valor = _evaluar(expresion)
    except Exception:
        return None, "No pude calcular esa expresión. Usa números y + - * / paréntesis."
    return _propuesta("Cálculo", f"{expresion} = {valor}", {}), None


def _evaluar(expresion):
    arbol = ast.parse(expresion, mode="eval")
    permitidos = (
        ast.Expression,
        ast.BinOp,
        ast.UnaryOp,
        ast.Constant,
        ast.Add,
        ast.Sub,
        ast.Mult,
        ast.Div,
        ast.Mod,
        ast.Pow,
        ast.USub,
        ast.UAdd,
        ast.Load,
    )
    for nodo in ast.walk(arbol):
        if not isinstance(nodo, permitidos):
            raise ValueError("operador no permitido")
        if isinstance(nodo, ast.Constant) and not isinstance(nodo.value, (int, float)):
            raise ValueError("solo números")
    return eval(compile(arbol, "<calc>", "eval"), {"__builtins__": {}})


# -- Escrituras (solo proponen) ----------------------------------------------


def _crear(args):
    entidad = (args.get("entidad") or "").strip().lower()
    datos = args.get("datos") or {}
    if entidad not in H.ESCRITURA_ENTIDADES or not isinstance(datos, dict):
        return None, f'No puedo crear "{entidad}".'
    if entidad == "transacciones":
        return _crear_transaccion(datos)
    if entidad == "tickets":
        return _crear_ticket(datos)
    if entidad == "carteras":
        return _crear_cartera(datos)
    if entidad == "pagos":
        return _crear_pago(datos)
    return _crear_categoria(datos)


def _crear_transaccion(datos):
    cartera_id, error = _resolver_cartera(datos.get("cartera"))
    if error:
        return None, error
    tipo = (datos.get("tipo") or "").strip().upper()
    if tipo not in ("INGRESO", "GASTO"):
        return None, "El tipo debe ser INGRESO o GASTO."
    try:
        monto = float(datos.get("monto") or 0)
    except (TypeError, ValueError):
        return None, "El monto debe ser un número mayor a 0."
    if monto <= 0:
        return None, "El monto debe ser un número mayor a 0."
    fecha = datos.get("fecha") or date.today().isoformat()
    try:
        date.fromisoformat(str(fecha))
    except ValueError:
        return None, "La fecha debe tener formato aaaa-MM-dd."
    cuerpo = {"tipo": tipo, "monto": monto, "fecha": str(fecha)}
    if tipo == "GASTO":
        categoria_id, error = _resolver_categoria(cartera_id, datos.get("categoria"))
        if error:
            return None, error
        cuerpo["categoriaId"] = categoria_id
    metodo = (datos.get("metodoPago") or "").strip().upper()
    if metodo:
        if metodo not in METODOS_PAGO:
            return None, "El método de pago debe ser EFECTIVO, TARJETA o TRANSFERENCIA."
        cuerpo["metodoPago"] = metodo
    if datos.get("descripcion"):
        cuerpo["descripcion"] = str(datos.get("descripcion")).strip()
    detalle = f"{tipo} de ${monto:,.2f} MXN el {fecha}."
    return _propuesta(
        "Registrar transacción",
        detalle,
        {"entidad": "transacciones", "carteraId": cartera_id, "datos": cuerpo},
    ), None


def _crear_ticket(datos):
    asunto = (datos.get("asunto") or "").strip()
    descripcion = (datos.get("descripcion") or "").strip()
    if not asunto:
        return None, "El asunto es obligatorio."
    if len(asunto) > 150:
        return None, "El asunto admite hasta 150 caracteres."
    if not descripcion:
        return None, "La descripción es obligatoria."
    if len(descripcion) > 3000:
        return None, "La descripción admite hasta 3000 caracteres."
    categoria = (datos.get("categoria") or "GENERAL").strip().upper()
    if categoria not in CATEGORIAS_TICKET:
        return None, "La categoría del ticket no es válida."
    prioridad = (datos.get("prioridad") or "MEDIA").strip().upper()
    if prioridad not in PRIORIDADES_TICKET:
        return None, "La prioridad del ticket no es válida."
    cuerpo = {
        "asunto": asunto,
        "descripcion": descripcion,
        "categoria": categoria,
        "prioridad": prioridad,
    }
    return _propuesta(
        "Crear ticket", f'Ticket "{asunto}".', {"entidad": "tickets", "datos": cuerpo}
    ), None


def _crear_cartera(datos):
    nombre = (datos.get("nombre") or "").strip()
    if not nombre:
        return None, "El nombre de la cartera es obligatorio."
    tipo = (datos.get("tipo") or "").strip().upper()
    if tipo not in TIPOS_CARTERA:
        return None, "El tipo debe ser HOGAR, VIAJE, EVENTO u OTRO."
    cuerpo = {"nombre": nombre, "tipo": tipo}
    if datos.get("descripcion"):
        cuerpo["descripcion"] = str(datos.get("descripcion")).strip()
    if datos.get("presupuestoInicial") is not None:
        try:
            cuerpo["presupuestoInicial"] = float(datos.get("presupuestoInicial"))
        except (TypeError, ValueError):
            return None, "El presupuesto debe ser un número."
    for clave in ("fechaInicio", "fechaFin"):
        if datos.get(clave):
            try:
                date.fromisoformat(str(datos.get(clave)))
            except ValueError:
                return None, "Las fechas deben tener formato aaaa-MM-dd."
            cuerpo[clave] = str(datos.get(clave))
    return _propuesta(
        "Crear cartera",
        f'Cartera "{nombre}" ({tipo}).',
        {"entidad": "carteras", "datos": cuerpo},
    ), None


def _crear_pago(datos):
    cartera_id, error = _resolver_cartera(datos.get("cartera"))
    if error:
        return None, error
    nombre = (datos.get("nombre") or "").strip()
    if not nombre:
        return None, "El nombre del pago es obligatorio."
    try:
        monto = float(datos.get("monto") or 0)
    except (TypeError, ValueError):
        return None, "El monto debe ser un número mayor a 0."
    if monto <= 0:
        return None, "El monto debe ser un número mayor a 0."
    frecuencia = (datos.get("frecuencia") or "").strip().upper()
    if frecuencia not in {"DIARIO", "SEMANAL", "QUINCENAL", "MENSUAL", "ANUAL"}:
        return (
            None,
            "La frecuencia debe ser DIARIO, SEMANAL, QUINCENAL, MENSUAL o ANUAL.",
        )
    fecha = datos.get("fechaInicio")
    if not fecha:
        return None, "La fecha de inicio es obligatoria (aaaa-MM-dd)."
    try:
        date.fromisoformat(str(fecha))
    except ValueError:
        return None, "La fecha de inicio debe tener formato aaaa-MM-dd."
    cuerpo = {
        "carteraId": cartera_id,
        "nombre": nombre,
        "monto": monto,
        "frecuencia": frecuencia,
        "fechaInicio": str(fecha),
    }
    if datos.get("descripcion"):
        cuerpo["descripcion"] = str(datos.get("descripcion")).strip()
    return _propuesta(
        "Crear pago recurrente",
        f'"{nombre}" de ${monto:,.2f} {frecuencia}.',
        {"entidad": "pagos", "datos": cuerpo},
    ), None


def _crear_categoria(datos):
    cartera_id, error = _resolver_cartera(datos.get("cartera"))
    if error:
        return None, error
    nombre = (datos.get("nombre") or "").strip()
    if not nombre:
        return None, "El nombre de la categoría es obligatorio."
    tipo = (datos.get("tipo") or "AMBOS").strip().upper()
    if tipo not in ("INGRESO", "GASTO", "AMBOS"):
        return None, "El tipo debe ser INGRESO, GASTO o AMBOS."
    return _propuesta(
        "Crear categoría",
        f'Categoría "{nombre}" ({tipo}).',
        {
            "entidad": "categorias",
            "carteraId": cartera_id,
            "datos": {"nombre": nombre, "tipo": tipo},
        },
    ), None


def propuesta_ticket(leido, cartera_id, imagen=None):
    """Arma la propuesta de transacción a partir del ticket leído por visión."""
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
    if propuesta is not None:
        propuesta["args_json"] = _con_comprobante(propuesta["args_json"], imagen)
        propuesta["detalle"] = f"{propuesta['detalle']} {descripcion[:200]}"
    return propuesta, error


def _con_comprobante(args_json, imagen):
    if not imagen:
        return args_json
    datos = json.loads(args_json)
    datos.setdefault("datos", {})["comprobanteBase64"] = imagen
    return json.dumps(datos, ensure_ascii=False)


def _actualizar(args):
    entidad = (args.get("entidad") or "").strip().lower()
    datos = args.get("datos") or {}
    try:
        rid = int(args.get("id"))
    except (TypeError, ValueError):
        return None, "Necesito el id del registro. Primero búscalo con consultar."
    if entidad not in (
        "transacciones",
        "tickets",
        "pagos",
        "carteras",
    ) or not isinstance(datos, dict):
        return None, "Puedo actualizar transacciones, tickets, pagos y carteras."
    if not datos:
        return None, "No mandaste campos para actualizar."

    cuerpo = dict(datos)
    if entidad == "transacciones":
        cuerpo, error = _normalizar_transaccion(cuerpo, args)
        if error:
            return None, error
    elif entidad == "carteras":
        if "tipo" in cuerpo:
            cuerpo["tipo"] = str(cuerpo["tipo"]).strip().upper()
        if "presupuestoInicial" in cuerpo:
            try:
                cuerpo["presupuestoInicial"] = float(cuerpo["presupuestoInicial"])
            except (TypeError, ValueError):
                return None, "El presupuesto debe ser un número."
        for campo in ("fechaInicio", "fechaFin"):
            if cuerpo.get(campo):
                try:
                    date.fromisoformat(str(cuerpo[campo]))
                except ValueError:
                    return None, "Las fechas deben tener formato aaaa-MM-dd."
    detalle = f"Editar {entidad} #{rid}: " + ", ".join(
        f"{k}={v}" for k, v in list(cuerpo.items())[:5]
    )
    return _propuesta(
        "Actualizar registro", detalle, {"entidad": entidad, "id": rid, "datos": cuerpo}
    ), None


def _normalizar_transaccion(datos, args):
    """Normaliza y resuelve la categoría por nombre usando la cartera."""
    if "monto" in datos:
        try:
            datos["monto"] = float(datos["monto"])
        except (TypeError, ValueError):
            return None, "El monto debe ser un número mayor a 0."
        if datos["monto"] <= 0:
            return None, "El monto debe ser un número mayor a 0."
    if datos.get("fecha"):
        try:
            date.fromisoformat(str(datos["fecha"]))
        except ValueError:
            return None, "La fecha debe tener formato aaaa-MM-dd."
        datos["fecha"] = str(datos["fecha"])
    if datos.get("tipo"):
        datos["tipo"] = str(datos["tipo"]).strip().upper()
        if datos["tipo"] not in ("INGRESO", "GASTO"):
            return None, "El tipo debe ser INGRESO o GASTO."
    if datos.get("metodoPago"):
        datos["metodoPago"] = str(datos["metodoPago"]).strip().upper()
        if datos["metodoPago"] not in METODOS_PAGO:
            return None, "El método de pago debe ser EFECTIVO, TARJETA o TRANSFERENCIA."
    categoria = datos.pop("categoria", None)
    if categoria:
        cartera_id, error = _resolver_cartera(
            datos.pop("cartera", None) or args.get("cartera")
        )
        if error:
            return None, error
        categoria_id, error = _resolver_categoria(cartera_id, categoria)
        if error:
            return None, error
        datos["categoriaId"] = categoria_id
    return datos, None


def _cambiar_estado(args):
    entidad = (args.get("entidad") or "").strip().lower()
    accion = (args.get("accion") or "").strip().lower()
    try:
        rid = int(args.get("id"))
    except (TypeError, ValueError):
        return None, "Necesito el id del registro. Primero búscalo con consultar."
    validas = {
        "carteras": ("inactivar", "reactivar", "finalizar"),
        "pagos": ("pausar", "reactivar", "marcar_hecho"),
    }
    if entidad not in validas or accion not in validas[entidad]:
        return None, "Esa acción no es válida para esa entidad."
    verbos = {
        "inactivar": "Inactivar cartera",
        "reactivar": "Reactivar",
        "finalizar": "Finalizar cartera",
        "pausar": "Pausar pago",
        "marcar_hecho": "Registrar pago hecho",
    }
    return _propuesta(
        verbos[accion],
        f"{verbos[accion]}: {entidad} #{rid}.",
        {"entidad": entidad, "id": rid, "accion": accion},
    ), None


def _eliminar(args):
    entidad = (args.get("entidad") or "").strip().lower()
    try:
        rid = int(args.get("id"))
    except (TypeError, ValueError):
        return (
            None,
            "Dime la entidad y el id del registro. Primero búscalo con consultar.",
        )
    if entidad not in ("transacciones", "tickets", "pagos"):
        return None, "Solo puedo eliminar transacciones, tickets y pagos."
    return _propuesta(
        "Eliminar registro",
        f"Se dará de baja {entidad} #{rid}.",
        {"entidad": entidad, "id": rid},
    ), None


def _lote(args):
    operaciones = args.get("operaciones")
    if not operaciones:
        return None, "El lote está vacío. Manda una o más operaciones."
    if len(operaciones) > 10:
        return None, "El lote admite máximo 10 operaciones."
    validadas, lineas = [], []
    for numero, operacion in enumerate(operaciones, 1):
        if not isinstance(operacion, dict):
            return None, f"La operación {numero} no es válida."
        herramienta = (operacion.get("herramienta") or "").lower()
        sub = {
            "entidad": operacion.get("entidad"),
            "datos": operacion.get("datos") or {},
        }
        if operacion.get("id") is not None:
            sub["id"] = operacion.get("id")
        if operacion.get("accion"):
            sub["accion"] = operacion.get("accion")
        if herramienta == "crear":
            propuesta, error = _crear(sub)
        elif herramienta == "actualizar":
            propuesta, error = _actualizar(sub)
        elif herramienta == "cambiar_estado":
            propuesta, error = _cambiar_estado(sub)
        elif herramienta == "eliminar":
            propuesta, error = _eliminar(sub)
        else:
            return None, f"La operación {numero} no trae herramienta válida."
        if propuesta is None:
            return None, f"Operación {numero}: {error}"
        validadas.append({"herramienta": herramienta, "args": propuesta["args_json"]})
        lineas.append(f"{numero}. {propuesta['titulo']}: {propuesta['detalle']}")
    return _propuesta(
        f"Lote de {len(validadas)} acciones",
        "\n".join(lineas),
        {"herramienta": "lote", "operaciones": validadas},
    ), None


def _confirmar_pendiente(hilo_id):
    from app.services import asistente_service as servicio

    propuesta = servicio.propuesta_pendiente(hilo_id) if hilo_id else None
    if propuesta is None:
        return None, "sin_pendiente"
    return {
        "titulo": propuesta["titulo"],
        "detalle": propuesta["detalle"],
        "args_json": propuesta["args_json"],
        "pendiente_id": propuesta["mensaje_id"],
    }, None


# -- Ejecución ----------------------------------------------------------------


def _insertar(entidad, args):
    datos = args.get("datos") or {}
    if entidad == "transacciones":
        payload, status = transaccion_service.crear(args["carteraId"], dict(datos))
    elif entidad == "tickets":
        payload, status = soporte_service.crear_ticket(dict(datos))
    elif entidad == "carteras":
        payload, status = cartera_service.crear(dict(datos))
    elif entidad == "pagos":
        payload, status = pago_service.crear(dict(datos))
    elif entidad == "categorias":
        payload, status = categoria_service.crear(args["carteraId"], dict(datos))
    else:
        return False, "", "Esa acción no se puede ejecutar."
    if status not in (200, 201) or not payload.get("ok"):
        return False, "", payload.get("mensaje") or "No se pudo ejecutar la acción."
    mensaje = payload.get("mensaje") or "Listo."
    if entidad == "transacciones":
        url = ((payload.get("data") or {}).get("transaccion") or {}).get(
            "comprobanteUrl"
        )
        if url:
            mensaje += " La foto del ticket quedó guardada como comprobante."
    return True, mensaje, None


def _actualizar_directo(args):
    entidad, rid, datos = (
        args.get("entidad"),
        args.get("id"),
        dict(args.get("datos") or {}),
    )
    if entidad == "transacciones":
        payload, status = transaccion_service.actualizar(rid, datos)
    elif entidad == "tickets":
        payload, status = soporte_service.editar_ticket(rid, datos)
    elif entidad == "pagos":
        payload, status = pago_service.editar(rid, datos)
    elif entidad == "carteras":
        payload, status = cartera_service.editar(rid, datos)
    else:
        return False, "", "Esa acción no se puede ejecutar."
    if status not in (200, 201) or not payload.get("ok"):
        return False, "", payload.get("mensaje") or "No se pudo ejecutar la acción."
    return True, payload.get("mensaje") or "Listo.", None


def _estado_directo(args):
    entidad, rid, accion = args.get("entidad"), args.get("id"), args.get("accion")
    if entidad == "carteras":
        acciones = {
            "inactivar": cartera_service.inactivar,
            "reactivar": cartera_service.reactivar,
            "finalizar": cartera_service.finalizar,
        }
        if accion not in acciones:
            return False, "", "Esa acción no es válida para una cartera."
        payload, status = acciones[accion](rid)
    elif entidad == "pagos":
        if accion == "marcar_hecho":
            payload, status = pago_service.marcar_hecho(rid, {})
        elif accion == "pausar":
            payload, status = pago_service.editar(rid, {"estado": "PAUSADO"})
        elif accion == "reactivar":
            payload, status = pago_service.editar(rid, {"estado": "ACTIVO"})
        else:
            return False, "", "Esa acción no es válida para un pago."
    else:
        return False, "", "Esa acción no se puede ejecutar."
    if status not in (200, 201) or not payload.get("ok"):
        return False, "", payload.get("mensaje") or "No se pudo ejecutar la acción."
    return True, payload.get("mensaje") or "Listo.", None


def _eliminar_directo(args):
    entidad, rid = args.get("entidad"), args.get("id")
    if entidad == "transacciones":
        payload, status = transaccion_service.eliminar(rid)
    elif entidad == "tickets":
        payload, status = soporte_service.eliminar_ticket(rid)
    elif entidad == "pagos":
        payload, status = pago_service.eliminar(rid)
    else:
        return False, "", "Esa acción no se puede ejecutar."
    if status not in (200, 201) or not payload.get("ok"):
        return False, "", payload.get("mensaje") or "No se pudo ejecutar la acción."
    return True, payload.get("mensaje") or "Listo.", None


def _ejecutar_lote(args):
    resultados = []
    for operacion in args.get("operaciones") or []:
        sub = json.loads(operacion.get("args") or "{}")
        herramienta = operacion.get("herramienta")
        if herramienta == "crear":
            ok, texto, error = _insertar(sub.get("entidad") or "", sub)
        elif herramienta == "actualizar":
            ok, texto, error = _actualizar_directo(sub)
        elif herramienta == "cambiar_estado":
            ok, texto, error = _estado_directo(sub)
        else:
            ok, texto, error = _eliminar_directo(sub)
        resultados.append(texto if ok else f"No se pudo: {error}")
        if not ok:
            return False, "\n".join(resultados), error
    return True, "\n".join(resultados), None


# -- Resolución y formato ------------------------------------------------------


def _resolver_cartera(valor):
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
    for cartera in payload.get("data") or []:
        if cartera.get("nombre", "").strip().lower() == texto.lower():
            return cartera.get("id"), None
    return (
        None,
        f'No encontré la cartera "{texto}". Revisa el nombre en la pantalla Carteras.',
    )


def _resolver_categoria(cartera_id, valor):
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
    for categoria in _extraer(payload.get("data")):
        if categoria.get("nombre", "").strip().lower() == texto.lower():
            return categoria.get("idCategoria") or categoria.get("id"), None
    return None, f'No encontré la categoría "{texto}".'


def _normalizar_filtros(filtros):
    """Tolera minúsculas, plurales y sinónimos en filtros de estado y tipo."""
    mapa = {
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
        "ACTIVO": "ACTIVO",
        "ACTIVOS": "ACTIVO",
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
    salida = dict(filtros)
    for clave in ("estado", "estatus", "estadoPago", "tipo", "prioridad"):
        valor = salida.get(clave)
        if isinstance(valor, str) and valor.strip():
            normal = mapa.get(valor.strip().upper())
            if normal:
                salida[clave] = normal
    return salida


def _extraer(datos):
    if isinstance(datos, list):
        return [f for f in datos if isinstance(f, dict)]
    if isinstance(datos, dict):
        for valor in datos.values():
            if isinstance(valor, list) and valor and isinstance(valor[0], dict):
                return valor
    return []


def _filtrar_filas(filas, filtros, campos):
    texto = (filtros.get("texto") or "").strip().lower()
    if not texto:
        return filas
    return [
        f
        for f in filas
        if texto in " ".join(str(f.get(c) or "") for c in campos).lower()
    ]


def _ordenar(filas, orden):
    if not isinstance(orden, dict) or not orden.get("campo"):
        return filas
    campo = orden.get("campo")
    reversa = (orden.get("direccion") or "desc") == "desc"
    try:
        return sorted(
            filas, key=lambda f: (f.get(campo) is None, f.get(campo)), reverse=reversa
        )
    except TypeError:
        return filas


def _resumen_fila(entidad, fila):
    if entidad == "carteras":
        return f"#{_id(fila, 'id')} {fila.get('nombre')} ({fila.get('tipo')}) · {fila.get('estado')}"
    if entidad == "transacciones":
        return (
            f"#{_id(fila, 'idTransaccion', 'id')} {fila.get('fecha')} {fila.get('tipo')} "
            f"${float(fila.get('monto') or 0):,.2f} · {fila.get('descripcion') or 'sin descripción'}"
        )
    if entidad == "categorias":
        return f"#{_id(fila, 'idCategoria', 'id')} {fila.get('nombre')} ({fila.get('tipo')})"
    if entidad == "pagos":
        return (
            f"#{_id(fila, 'idPagoRecurrente', 'id')} {fila.get('nombre')} "
            f"${float(fila.get('monto') or 0):,.2f} "
            f"{fila.get('frecuencia')} · {fila.get('estado')}"
        )
    if entidad == "tickets":
        return f"#{fila.get('idTicket')} {fila.get('asunto')} · {fila.get('estado')}"
    return ", ".join(f"{k}={v}" for k, v in list(fila.items())[:4])


def _id(fila, *claves):
    for clave in claves:
        if fila.get(clave) is not None:
            return fila[clave]
    return "?"
