import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.services import asistente_service


def _cliente():
    return create_app().test_client()


def test_rutas_registradas():
    reglas = {regla.rule for regla in create_app().url_map.iter_rules()}
    assert "/asistente/hilos" in reglas
    assert "/asistente/mensaje" in reglas
    assert "/asistente/confirmar" in reglas


def test_hilos_sin_token():
    respuesta = _cliente().get("/asistente/hilos")
    assert respuesta.status_code == 401
    assert respuesta.is_json


def test_mensaje_sin_token():
    respuesta = _cliente().post("/asistente/mensaje", json={"texto": "hola"})
    assert respuesta.status_code == 401


def test_confirmar_sin_token():
    respuesta = _cliente().post(
        "/asistente/confirmar", json={"mensajeId": "x", "confirmar": True}
    )
    assert respuesta.status_code == 401


def test_conversar_rechaza_texto_vacio():
    payload, status = asistente_service.conversar(1, "   ")
    assert status == 400
    assert payload["ok"] is False


def test_conversar_rechaza_texto_largo():
    payload, status = asistente_service.conversar(1, "x" * 1001)
    assert status == 400
    assert payload["ok"] is False


def test_confirmar_propuesta_inexistente():
    payload, status = asistente_service.confirmar(1, "inexistente", True)
    assert status == 404
    assert payload["ok"] is False


def test_confirmar_valor_no_booleano():
    payload, status = asistente_service.conversar(1, "necesito ayuda con un reporte")
    assert status == 200
    propuesta = payload["data"].get("propuesta")
    assert propuesta is not None
    respuesta, status = asistente_service.confirmar(1, propuesta["mensajeId"], "si")
    assert status == 400
    assert respuesta["ok"] is False


def test_propuesta_expirada():
    payload, _ = asistente_service.conversar(1, "ayuda con una falla")
    propuesta = payload["data"]["propuesta"]
    asistente_service._PROPUESTAS[propuesta["mensajeId"]]["expiraEn"] = time.time() - 1
    respuesta, status = asistente_service.confirmar(1, propuesta["mensajeId"], True)
    assert status == 409
    assert respuesta["ok"] is False


def test_conversar_responde_carteras_activas(monkeypatch):
    import app.services.cartera_service as cartera_service

    monkeypatch.setattr(
        cartera_service,
        "listar",
        lambda estado="ACTIVA": (
            {"ok": True, "data": [{"nombre": "Hogar", "tipo": "HOGAR"}]},
            200,
        ),
    )
    payload, status = asistente_service.conversar(9, "¿Qué carteras tengo activas?")
    assert status == 200
    assert "Hogar" in payload["data"]["contenido"]
    assert payload["data"]["propuesta"] is None


def test_conversar_sin_carteras_activas(monkeypatch):
    import app.services.cartera_service as cartera_service

    monkeypatch.setattr(
        cartera_service,
        "listar",
        lambda estado="ACTIVA": ({"ok": True, "data": []}, 200),
    )
    payload, status = asistente_service.conversar(9, "qué carteras tengo")
    assert status == 200
    assert "No tienes carteras activas" in payload["data"]["contenido"]
