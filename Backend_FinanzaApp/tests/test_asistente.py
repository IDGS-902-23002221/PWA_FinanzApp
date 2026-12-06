import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.services import asistente_limite, asistente_service


import pytest


@pytest.fixture(autouse=True)
def _contexto():
    app = create_app()
    with app.app_context():
        yield app


def _cliente():
    return create_app().test_client()


def test_rutas_registradas():
    reglas = {regla.rule for regla in create_app().url_map.iter_rules()}
    assert "/asistente/hilos" in reglas
    assert "/asistente/mensaje" in reglas
    assert "/asistente/mensaje/flujo" in reglas
    assert "/asistente/confirmar" in reglas


def test_hilos_sin_token():
    respuesta = _cliente().get("/asistente/hilos")
    assert respuesta.status_code == 401
    assert respuesta.is_json


def test_mensaje_sin_token():
    respuesta = _cliente().post("/asistente/mensaje", json={"texto": "hola"})
    assert respuesta.status_code == 401


def test_flujo_sin_token():
    respuesta = _cliente().post("/asistente/mensaje/flujo", json={"texto": "hola"})
    assert respuesta.status_code == 401


def test_confirmar_sin_token():
    respuesta = _cliente().post(
        "/asistente/confirmar", json={"mensajeId": "x", "confirmar": True}
    )
    assert respuesta.status_code == 401


def test_conversar_rechaza_texto_vacio():
    payload, status = asistente_service.conversar(1, "Ana", "   ")
    assert status == 400
    assert payload["ok"] is False


def test_conversar_rechaza_texto_largo():
    payload, status = asistente_service.conversar(1, "Ana", "x" * 1001)
    assert status == 400
    assert payload["ok"] is False


def test_conversar_respuesta_texto(monkeypatch):
    monkeypatch.setattr(
        "app.services.asistente_service.cliente.completar",
        lambda *a, **k: {"contenido": "Hola, ¿en qué te ayudo?", "llamadas": []},
    )
    payload, status = asistente_service.conversar(11, "Ana", "hola")
    assert status == 200
    assert payload["data"]["contenido"] == "Hola, ¿en qué te ayudo?"
    assert payload["data"]["propuesta"] is None
    assert payload["data"]["hiloId"]


def test_conversar_propone_y_confirma(monkeypatch):
    # calcular es lectura: se ejecuta en el mismo turno y resume al final.
    llamadas = {"n": 0}

    def _completar(*a, **k):
        llamadas["n"] += 1
        if llamadas["n"] == 1:
            return {
                "contenido": "",
                "llamadas": [{"nombre": "calcular", "args": {"expresion": "2+2"}}],
            }
        return {"contenido": "Son 4.", "llamadas": []}

    monkeypatch.setattr("app.services.asistente_service.cliente.completar", _completar)
    payload, status = asistente_service.conversar(12, "Ana", "cuánto es 2+2")
    assert status == 200
    assert "4" in payload["data"]["contenido"]


def test_confirmar_propuesta_inexistente():
    payload, status = asistente_service.confirmar(1, "inexistente", True)
    assert status == 404
    assert payload["ok"] is False


def test_confirmar_valor_no_booleano():
    payload, status = asistente_service.confirmar(1, "x", "si")
    assert status == 400
    assert payload["ok"] is False


def test_propuesta_expirada(monkeypatch):
    monkeypatch.setattr(
        "app.services.asistente_service.cliente.completar",
        lambda *a, **k: {
            "contenido": "Va:",
            "llamadas": [
                {
                    "nombre": "crear",
                    "args": {
                        "entidad": "tickets",
                        "datos": {"asunto": "Falla", "descripcion": "Se cayó"},
                    },
                }
            ],
        },
    )
    payload, status = asistente_service.conversar(13, "Ana", "reporto una falla")
    assert status == 200
    propuesta = payload["data"]["propuesta"]
    assert propuesta is not None
    import time

    asistente_service._HILOS[13][payload["data"]["hiloId"]]["mensajes"][-1][
        "propuesta"
    ]["expiraEn"] = time.time() - 1
    respuesta, status = asistente_service.confirmar(13, propuesta["mensajeId"], True)
    assert status == 200
    assert "expiró" in respuesta["data"]["contenido"]


def test_limite_por_usuario():
    assert asistente_limite.excedido(999001) is False
    assert asistente_limite.excedido(999001) is False
    assert asistente_limite.excedido(999001) is False
    assert asistente_limite.excedido(999001) is True
    assert asistente_limite.excedido(999002) is False


def test_normalizar_filtros_tolera_variantes():
    from app.services import asistente_datos as datos

    filtros = datos._normalizar_filtros(
        {"estado": "activas", "tipo": "gastos", "texto": "luz"}
    )
    assert filtros == {"estado": "ACTIVA", "tipo": "GASTO", "texto": "luz"}
