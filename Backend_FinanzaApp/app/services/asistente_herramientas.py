"""Herramientas genéricas del asistente. El modelo compone casos con estas."""


def _texto(descripcion):
    return {"type": "string", "description": descripcion}


def _numero(descripcion):
    return {"type": "number", "description": descripcion}


def _objeto(descripcion):
    return {"type": "object", "description": descripcion, "additionalProperties": True}


def _herramienta(nombre, descripcion, propiedades, requeridos):
    return {
        "type": "function",
        "name": nombre,
        "description": descripcion,
        "parameters": {
            "type": "object",
            "properties": propiedades,
            "required": requeridos,
            "additionalProperties": False,
        },
    }


def definiciones():
    entidad = {
        "type": "string",
        "enum": ["carteras", "transacciones", "categorias", "pagos", "tickets"],
        "description": "Entidad de FinanzApp.",
    }
    return [
        _herramienta(
            "consultar",
            "Consulta cualquier entidad. Acepta filtros simples, rangos, orden y límite. Úsala también para encontrar ids antes de actualizar o eliminar.",
            {
                "entidad": dict(entidad),
                "filtros": _objeto(
                    "Filtros. Claves: texto, id, nombre, cartera, tipo, categoria, descripcion, "
                    "estado (ACTIVA/ARCHIVADA/FINALIZADA/TODAS, ABIERTO/EN_PROCESO/RESUELTO/CERRADO "
                    "o ACTIVO/PAUSADO/CANCELADO), estatus, prioridad, fecha, monto. "
                    "Un texto filtra por coincidencia. "
                    'Un rango se manda como {desde, hasta} o {min, max}. Ejemplo: {"tipo":"GASTO",'
                    '"fecha":{"desde":"2026-11-01","hasta":"2026-11-30"}}.'
                ),
                "orden": {
                    "type": "object",
                    "description": 'Ej. {"campo":"fecha","direccion":"desc"}.',
                    "properties": {
                        "campo": _texto("Campo por el que ordenar."),
                        "direccion": {"type": "string", "enum": ["asc", "desc"]},
                    },
                },
                "limite": {
                    "type": "integer",
                    "description": "Máximo de filas (1-50, default 20).",
                },
            },
            ["entidad"],
        ),
        _herramienta(
            "reporte",
            "Resumen de una cartera: ingresos, gastos, saldo y gastos por categoría. Acepta periodo mensual o rango desde/hasta.",
            {
                "cartera": _texto(
                    "Nombre o id de la cartera. Si se omite, pregunta cuál."
                ),
                "periodo": _texto("aaaa-MM. Si se omite, el mes actual."),
                "desde": _texto("Fecha inicial aaaa-MM-dd para un rango."),
                "hasta": _texto("Fecha final aaaa-MM-dd para un rango."),
                "tipo": _texto("Tipo de cartera: HOGAR, VIAJE, EVENTO u OTRO."),
            },
            [],
        ),
        _herramienta(
            "calcular",
            "Calculadora exacta: +, -, *, / y paréntesis. Úsala para presupuestos, divisiones de gastos y cualquier cuenta.",
            {"expresion": _texto("Ej. (250+180)/2")},
            ["expresion"],
        ),
        _herramienta(
            "crear",
            "Propone crear un registro. No se guarda hasta que el usuario confirme. Consulta antes si necesitas ids o faltan datos.",
            {
                "entidad": dict(entidad),
                "datos": _objeto(
                    "Datos del registro. transacciones: cartera (nombre o id), tipo (INGRESO/GASTO), "
                    "monto, fecha (aaaa-MM-dd, default hoy), categoria (nombre, obligatoria en GASTO), "
                    "metodoPago (EFECTIVO/TARJETA/TRANSFERENCIA), descripcion. "
                    "tickets: asunto, descripcion, categoria (GENERAL/CUENTA/CARTERA/PAGOS/ERROR/OTRO), "
                    "prioridad (BAJA/MEDIA/ALTA/URGENTE). "
                    "carteras: nombre, tipo (HOGAR/VIAJE/EVENTO/OTRO), descripcion, presupuestoInicial, "
                    "fechaInicio, fechaFin. "
                    "pagos: cartera (nombre o id), nombre, monto, frecuencia "
                    "(DIARIO/SEMANAL/QUINCENAL/MENSUAL/ANUAL), fechaInicio, categoriaId, descripcion. "
                    "categorias: cartera (nombre o id), nombre, tipo (INGRESO/GASTO/AMBOS)."
                ),
            },
            ["entidad", "datos"],
        ),
        _herramienta(
            "actualizar",
            "Propone editar un registro existente. Manda solo los campos que cambian. Necesita el id; búscalo con consultar. No se guarda hasta confirmar.",
            {
                "entidad": dict(entidad),
                "id": _texto("Id del registro."),
                "datos": _objeto(
                    "Campos a cambiar. transacciones: tipo, monto, fecha, categoria (nombre o id), "
                    "metodoPago, descripcion. carteras: nombre, tipo, descripcion, presupuestoInicial, "
                    "fechaInicio, fechaFin. pagos: nombre, monto, frecuencia, fechaInicio, estado "
                    "(ACTIVO/PAUSADO), descripcion. tickets: asunto, descripcion, categoria, prioridad."
                ),
            },
            ["entidad", "id", "datos"],
        ),
        _herramienta(
            "cambiar_estado",
            "Propone cambiar el estado de una cartera o un pago. carteras: inactivar, reactivar, finalizar. "
            "pagos: pausar, reactivar, marcar_hecho (registra la ejecución del pago). Necesita el id; búscalo con consultar.",
            {
                "entidad": {"type": "string", "enum": ["carteras", "pagos"]},
                "id": _texto("Id del registro."),
                "accion": {
                    "type": "string",
                    "enum": [
                        "inactivar",
                        "reactivar",
                        "finalizar",
                        "pausar",
                        "marcar_hecho",
                    ],
                },
            },
            ["entidad", "id", "accion"],
        ),
        _herramienta(
            "eliminar",
            "Propone dar de baja un registro. Necesita el id; búscalo con consultar. No se ejecuta hasta confirmar.",
            {"entidad": dict(entidad), "id": _texto("Id del registro.")},
            ["entidad", "id"],
        ),
        _herramienta(
            "confirmar_pendiente",
            "Ejecuta la propuesta pendiente del hilo cuando el usuario la confirma con palabras (ej. 'sí, regístralo'). Úsala solo si hay una propuesta pendiente.",
            {},
            [],
        ),
        _herramienta(
            "lote",
            "Varias escrituras en una sola confirmación (ej. dos gastos). Cada operación es "
            "{herramienta: crear|actualizar|eliminar|cambiar_estado, entidad, datos, id?, accion?} "
            "con las mismas claves que esas herramientas. Úsala cuando el usuario pida dos o más cosas.",
            {
                "operaciones": {
                    "type": "array",
                    "description": "Operaciones en orden (máximo 10).",
                    "items": {
                        "type": "object",
                        "properties": {
                            "herramienta": {
                                "type": "string",
                                "enum": [
                                    "crear",
                                    "actualizar",
                                    "eliminar",
                                    "cambiar_estado",
                                ],
                            },
                            "entidad": dict(entidad),
                            "datos": _objeto("Mismas claves que crear/actualizar."),
                            "id": _texto("Id del registro (actualizar y eliminar)."),
                            "accion": _texto(
                                "Solo cambiar_estado: inactivar, finalizar, pausar, marcar_hecho…"
                            ),
                        },
                        "required": ["herramienta", "entidad"],
                    },
                }
            },
            ["operaciones"],
        ),
    ]


ENTIDADES = {"carteras", "transacciones", "categorias", "pagos", "tickets"}
ESCRITURA_ENTIDADES = {"transacciones", "tickets", "carteras", "pagos", "categorias"}
