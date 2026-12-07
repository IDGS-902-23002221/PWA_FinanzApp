"""Herramientas de lectura del asistente: consultar, reporte y calcular."""

import ast
from datetime import date, timedelta

from app.services import asistente_resolver as resolver
from app.services import asistente_herramientas as herramientas
from app.services import cartera_service, categoria_service, pago_service
from app.services import reporte_service, soporte_service, transaccion_service
from app.services.asistente_propuesta import Propuesta

ENTIDADES = herramientas.ENTIDADES


def consultar(args):
    entidad = _texto(args.get("entidad"))
    if entidad not in ENTIDADES:
        return None, f'No puedo consultar "{entidad}".'

    filtros = args.get("filtros")
    filtros = resolver.normalizar_filtros(filtros if isinstance(filtros, dict) else {})
    limite, error = _limite(args.get("limite"))
    if error:
        return None, error

    lectores = {
        "carteras": _carteras,
        "transacciones": _transacciones,
        "categorias": _categorias,
        "pagos": _pagos,
        "tickets": _tickets,
    }
    filas, error = lectores[entidad](filtros, limite)
    if error:
        return None, error

    filas = resolver.ordenar(filas, args.get("orden"))
    total = len(filas)
    visibles = filas[:limite]
    if not visibles:
        return Propuesta("Consulta", "Sin resultados con esos filtros."), None
    lineas = "\n".join(f"- {resolver.resumen(entidad, fila)}" for fila in visibles)
    return Propuesta("Consulta", f"{total} resultado(s):\n{lineas}"), None


def reporte(args):
    cartera_id, error = resolver.cartera(args.get("cartera"))
    if error:
        return None, error

    desde = args.get("desde")
    hasta = args.get("hasta")
    periodo = args.get("periodo")
    if periodo and not desde and not hasta:
        desde, hasta = _rango_de_periodo(periodo)

    payload, status = reporte_service.vista_previa(
        cartera_id=str(cartera_id),
        tipo=args.get("tipo"),
        fecha_inicio=desde,
        fecha_fin=hasta,
    )
    if status != 200:
        return None, payload.get("mensaje") or "No pude generar el reporte."

    datos = payload.get("data") or {}
    indicadores = datos.get("indicadores") or {}
    etiquetas = (
        ("totalIngresos", "Ingresos"),
        ("totalGastos", "Gastos"),
        ("ahorro", "Ahorro"),
        ("movimientos", "Movimientos"),
    )
    partes = []
    for clave, etiqueta in etiquetas:
        valor = indicadores.get(clave)
        if isinstance(valor, bool) or not isinstance(valor, (int, float)):
            continue
        if clave == "movimientos":
            partes.append(f"{etiqueta}: {int(valor)}")
        else:
            partes.append(f"{etiqueta}: ${valor:,.2f}")

    gastos = ((datos.get("graficas") or {}).get("gastosPorCategoria")) or []
    if gastos:
        top = ", ".join(
            f"{fila.get('categoria') or 'Sin categoría'} ${float(fila.get('monto') or 0):,.2f}"
            for fila in gastos[:3]
        )
        partes.append(f"Gastos por categoría (top): {top}")

    if not partes:
        return Propuesta("Reporte", "Sin movimientos en ese periodo."), None
    return Propuesta("Reporte", "; ".join(partes)), None


def _rango_de_periodo(periodo):
    """Convierte 'aaaa-MM' en (primer día, último día) del mes."""
    texto = str(periodo).strip()
    try:
        anio, mes = (int(parte) for parte in texto.split("-")[:2])
        inicio = date(anio, mes, 1)
    except (TypeError, ValueError):
        return None, None
    if mes == 12:
        siguiente = date(anio + 1, 1, 1)
    else:
        siguiente = date(anio, mes + 1, 1)
    return inicio.isoformat(), (siguiente - timedelta(days=1)).isoformat()


def calcular(args):
    expresion = _texto(args.get("expresion"))
    if not expresion:
        return None, "Dime la operación que quieres calcular."
    try:
        valor = _evaluar(expresion)
    except (SyntaxError, ValueError, ZeroDivisionError):
        return None, "No pude calcular esa expresión. Usa números y + - * / paréntesis."
    return Propuesta("Cálculo", f"{expresion} = {valor}"), None


def _carteras(filtros, _limite):
    estado = filtros.get("estado") or "ACTIVA"
    estados = ["ACTIVA", "ARCHIVADA", "FINALIZADA"] if estado == "TODAS" else [estado]
    filas = []
    for uno in estados:
        payload, status = cartera_service.listar(
            estado=uno,
            tipo=filtros.get("tipo") or "",
            busqueda=filtros.get("texto") or filtros.get("nombre") or "",
        )
        if status != 200:
            return [], payload.get("mensaje") or "No pude consultar las carteras."
        filas.extend(resolver.filas(payload.get("data")))
    return filas, None


def _transacciones(filtros, limite):
    cartera_id, error = resolver.cartera(filtros.get("cartera"))
    if error:
        return [], error
    rango = filtros.get("fecha") if isinstance(filtros.get("fecha"), dict) else {}
    payload, status = transaccion_service.listar(
        cartera_id,
        pagina="1",
        por_pagina=str(min(limite, 100)),
        desde=rango.get("desde"),
        hasta=rango.get("hasta"),
    )
    if status != 200:
        return [], payload.get("mensaje") or "No pude consultar las transacciones."

    filas = resolver.filtrar_texto(
        resolver.filas(payload.get("data")), filtros.get("texto"), ("descripcion",)
    )
    if filtros.get("tipo"):
        filas = [fila for fila in filas if fila.get("tipo") == filtros["tipo"]]
    if filtros.get("categoria"):
        buscada = str(filtros["categoria"]).lower()
        filas = [
            fila
            for fila in filas
            if buscada in str((fila.get("categoria") or {}).get("nombre") or "").lower()
        ]
    return filas, None


def _categorias(filtros, _limite):
    cartera_id, error = resolver.cartera(filtros.get("cartera"))
    if error:
        return [], error
    payload, status = categoria_service.listar(cartera_id, tipo=filtros.get("tipo"))
    if status != 200:
        return [], payload.get("mensaje") or "No pude consultar las categorías."
    return resolver.filtrar_texto(
        resolver.filas(payload.get("data")), filtros.get("texto"), ("nombre",)
    ), None


def _pagos(filtros, limite):
    cartera_id = None
    if filtros.get("cartera"):
        cartera_id, error = resolver.cartera(filtros.get("cartera"))
        if error:
            return [], error
    payload, status = pago_service.listar(
        cartera_id=cartera_id,
        estado=filtros.get("estado") or filtros.get("estadoPago"),
        pagina="1",
        por_pagina=str(min(limite, 100)),
    )
    if status != 200:
        return [], payload.get("mensaje") or "No pude consultar los pagos."
    return resolver.filtrar_texto(
        resolver.filas(payload.get("data")), filtros.get("texto"), ("nombre",)
    ), None


def _tickets(filtros, limite):
    payload, status = soporte_service.listar_tickets(
        estado=filtros.get("estado") or filtros.get("estatus"),
        categoria=filtros.get("categoria"),
        prioridad=filtros.get("prioridad"),
        busqueda=filtros.get("texto") or filtros.get("asunto"),
        por_pagina=str(min(limite, 100)),
    )
    if status != 200:
        return [], payload.get("mensaje") or "No pude consultar los tickets."
    return resolver.filas(payload.get("data")), None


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


def _limite(valor):
    try:
        numero = int(valor or 20)
    except (TypeError, ValueError):
        return 20, "El límite debe ser un número entre 1 y 50."
    return max(1, min(50, numero)), None


def _texto(valor):
    return valor.strip().lower() if isinstance(valor, str) else ""
