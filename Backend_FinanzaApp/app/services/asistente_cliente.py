import json
import logging
import sys

import requests
from flask import current_app

BASE_DEFAULT = "https://opencode.ai/zen/go/v1"
MODELO_DEFAULT = "muse-spark-1.3-contributor"
UA = "FinanzApp-Asistente/1.0"

bitacora = logging.getLogger("finanzapp.asistente")
if not bitacora.handlers:
    _manejador = logging.StreamHandler(sys.stdout)
    _manejador.setFormatter(logging.Formatter("asistente: %(message)s"))
    bitacora.addHandler(_manejador)
bitacora.setLevel(logging.INFO)


def configurado():
    return bool((current_app.config.get("ASISTENTE_API_KEY") or "").strip())


def completar(instrucciones, historial, herramientas, sesion, al_fragmento=None):
    """Llama al API de OpenCode Go (formato Responses).

    historial: [(rol, texto)]. herramientas: definiciones formato Responses.
    Devuelve {"contenido": str, "llamadas": [{"nombre", "args"}]} o None.
    """
    clave = (current_app.config.get("ASISTENTE_API_KEY") or "").strip()
    if not clave:
        return None

    cfg = current_app.config
    base = (cfg.get("ASISTENTE_BASE_URL") or BASE_DEFAULT).rstrip("/")
    cuerpo = {
        "model": cfg.get("ASISTENTE_MODELO") or MODELO_DEFAULT,
        "input": [{"role": "system", "content": instrucciones}]
        + [{"role": rol, "content": texto} for rol, texto in historial],
        "max_output_tokens": int(cfg.get("ASISTENTE_MAX_TOKENS") or 8192),
        "reasoning": {"effort": cfg.get("ASISTENTE_ESFUERZO") or "low"},
    }
    if herramientas:
        cuerpo["tools"] = herramientas
        cuerpo["tool_choice"] = "auto"

    flujo = al_fragmento is not None
    if flujo:
        cuerpo["stream"] = True

    for intento in range(2):
        try:
            respuesta = requests.post(
                f"{base}/responses",
                headers={
                    "Authorization": f"Bearer {clave}",
                    "x-opencode-session": sesion,
                    "User-Agent": UA,
                    "Content-Type": "application/json",
                },
                json=cuerpo,
                timeout=120,
                stream=flujo,
            )
            if respuesta.status_code >= 500:
                continue
            if respuesta.status_code != 200:
                bitacora.warning(
                    "Asistente respondió %s: %s",
                    respuesta.status_code,
                    respuesta.text[:500],
                )
                return None
            # Sin charset en SSE, requests cae a latin-1 y rompe acentos.
            respuesta.encoding = "utf-8"
            if flujo:
                return _leer_flujo(respuesta, al_fragmento)
            return _a_chat(respuesta.json())
        except (requests.RequestException, ValueError) as error:
            bitacora.warning(
                "No se pudo contactar al asistente (intento %s): %s", intento + 1, error
            )
            # Un flujo cortado se reintenta sin flujo: repetir fragmentos confunde.
            flujo = False
            cuerpo.pop("stream", None)

    return None


def completar_vision(instrucciones, texto, imagen, sesion):
    """Llama al API con una imagen. Devuelve el texto del modelo o None."""
    clave = (current_app.config.get("ASISTENTE_API_KEY") or "").strip()
    if not clave:
        return None

    cfg = current_app.config
    base = (cfg.get("ASISTENTE_BASE_URL") or BASE_DEFAULT).rstrip("/")
    cuerpo = {
        "model": cfg.get("ASISTENTE_MODELO") or MODELO_DEFAULT,
        "input": [
            {"role": "system", "content": instrucciones},
            {
                "role": "user",
                "content": [
                    {"type": "input_text", "text": texto},
                    {"type": "input_image", "image_url": imagen},
                ],
            },
        ],
        "max_output_tokens": 4000,
        "reasoning": {"effort": cfg.get("ASISTENTE_ESFUERZO") or "low"},
    }

    for intento in range(2):
        try:
            respuesta = requests.post(
                f"{base}/responses",
                headers={
                    "Authorization": f"Bearer {clave}",
                    "x-opencode-session": sesion,
                    "User-Agent": UA,
                    "Content-Type": "application/json",
                },
                json=cuerpo,
                timeout=180,
            )
            if respuesta.status_code >= 500:
                continue
            respuesta.encoding = "utf-8"
            if respuesta.status_code != 200:
                bitacora.warning(
                    "Asistente visión respondió %s: %s",
                    respuesta.status_code,
                    respuesta.text[:300],
                )
                return None
            datos = _a_chat(respuesta.json())
            return (datos or {}).get("contenido") or None
        except (requests.RequestException, ValueError) as error:
            bitacora.warning(
                "No se pudo analizar la imagen (intento %s): %s", intento + 1, error
            )
    return None


def _leer_flujo(respuesta, al_fragmento):
    texto = []
    llamadas = []
    for linea in respuesta.iter_lines(decode_unicode=True):
        if not linea or not linea.startswith("data:"):
            continue
        datos = linea[5:].strip()
        if not datos or datos == "[DONE]":
            continue
        try:
            evento = json.loads(datos)
        except ValueError:
            continue
        tipo = evento.get("type", "")
        if tipo == "response.output_text.delta":
            fragmento = evento.get("delta", "")
            if fragmento:
                texto.append(fragmento)
                al_fragmento(fragmento)
        elif tipo == "response.output_item.done":
            item = evento.get("item") or {}
            if item.get("type") == "function_call":
                llamadas.append(_a_llamada(item))
        elif tipo == "response.completed":
            final = evento.get("response")
            if final is not None:
                return _a_chat(final)
    return {"contenido": "".join(texto), "llamadas": llamadas}


def _a_llamada(item):
    try:
        args = json.loads(item.get("arguments") or "{}")
    except ValueError:
        args = {}
    if not isinstance(args, dict):
        args = {}
    return {"nombre": item.get("name") or "", "args": args}


def _a_chat(respuesta):
    if not isinstance(respuesta, dict):
        return None
    if "choices" in respuesta:
        mensaje = (respuesta.get("choices") or [{}])[0].get("message") or {}
        llamadas = []
        for llamada in mensaje.get("tool_calls") or []:
            funcion = (llamada or {}).get("function") or {}
            llamadas.append(
                {
                    "nombre": funcion.get("name") or "",
                    "args": _args_texto(funcion.get("arguments")),
                }
            )
        return {
            "contenido": (mensaje.get("content") or "").strip(),
            "llamadas": llamadas,
        }
    texto = []
    llamadas = []
    for salida in respuesta.get("output") or []:
        if not isinstance(salida, dict):
            continue
        if salida.get("type") == "message":
            for parte in salida.get("content") or []:
                if isinstance(parte, dict) and parte.get("type") == "output_text":
                    texto.append(parte.get("text") or "")
        elif salida.get("type") == "function_call":
            llamadas.append(_a_llamada(salida))
    return {"contenido": "".join(texto).strip(), "llamadas": llamadas}


def _args_texto(argumentos):
    if isinstance(argumentos, dict):
        return argumentos
    try:
        args = json.loads(argumentos or "{}")
    except ValueError:
        return {}
    return args if isinstance(args, dict) else {}
