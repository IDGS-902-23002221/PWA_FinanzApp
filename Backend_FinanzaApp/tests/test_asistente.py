import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest

from app import create_app
from app.extensions import db
from app.models import HiloAsistente, MensajeAsistente
from app.services import asistente_limite, asistente_service


@pytest.fixture(scope="module")
def _app():
    app = create_app()
    with app.app_context():
        yield app


@pytest.fixture
def usuario_id(_app):
    # Usuario real de desarrollo: los hilos tienen llave foránea.
    fila = db.session.execute(
        db.text("SELECT TOP 1 idUsuario FROM USUARIO ORDER BY idUsuario")
    ).scalar_one()
    return fila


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


def test_confirmar_sin_token():
    respuesta = _cliente().post(
        "/asistente/confirmar", json={"mensajeId": "1", "confirmar": True}
    )
    assert respuesta.status_code == 401


def test_conversar_rechaza_texto_vacio(_app):
    payload, status = asistente_service.conversar(1, "Ana", "   ")
    assert status == 400
    assert payload["ok"] is False


def test_conversar_rechaza_texto_largo(_app):
    payload, status = asistente_service.conversar(1, "Ana", "x" * 1001)
    assert status == 400
    assert payload["ok"] is False


def test_conversar_guarda_hilo_en_bd(_app, usuario_id, monkeypatch):
    monkeypatch.setattr(
        "app.services.asistente_service.cliente.completar",
        lambda *a, **k: {"contenido": "Hola, ¿en qué te ayudo?", "llamadas": []},
    )
    payload, status = asistente_service.conversar(usuario_id, "Ana", "hola")
    assert status == 200
    assert payload["data"]["contenido"] == "Hola, ¿en qué te ayudo?"
    assert payload["data"]["propuesta"] is None
    hilo_id = int(payload["data"]["hiloId"])
    assert db.session.get(HiloAsistente, hilo_id) is not None
    mensajes = (
        db.session.execute(
            db.select(MensajeAsistente).where(MensajeAsistente.hiloId == hilo_id)
        )
        .scalars()
        .all()
    )
    assert [m.rol for m in mensajes] == ["usuario", "asistente"]
    asistente_service.eliminar_hilo(usuario_id, hilo_id)
    assert db.session.get(HiloAsistente, hilo_id) is None


def test_confirmar_propuesta_inexistente(_app):
    payload, status = asistente_service.confirmar(1, "999999999", True)
    assert status == 404
    assert payload["ok"] is False


def test_confirmar_valor_no_booleano(_app):
    payload, status = asistente_service.confirmar(1, "1", "si")
    assert status == 400
    assert payload["ok"] is False


def test_propuesta_expirada(_app, usuario_id, monkeypatch):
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
    payload, status = asistente_service.conversar(
        usuario_id, "Ana", "reporto una falla"
    )
    assert status == 200
    propuesta = payload["data"]["propuesta"]
    assert propuesta is not None
    from datetime import datetime, timedelta

    mensaje = db.session.get(MensajeAsistente, int(propuesta["mensajeId"]))
    mensaje.propuestaExpira = datetime.utcnow() - timedelta(minutes=1)
    db.session.commit()
    respuesta, status = asistente_service.confirmar(
        usuario_id, propuesta["mensajeId"], True
    )
    assert status == 200
    assert "expiró" in respuesta["data"]["contenido"]
    asistente_service.eliminar_hilo(usuario_id, payload["data"]["hiloId"])


def test_limite_por_usuario():
    assert asistente_limite.excedido(999001) is False
    assert asistente_limite.excedido(999001) is False
    assert asistente_limite.excedido(999001) is False
    assert asistente_limite.excedido(999001) is True
    assert asistente_limite.excedido(999002) is False


def test_comprobante_se_decodifica():
    from app.services import transaccion_service as servicio

    imagen, mime, error = servicio._decodificar_comprobante(
        "data:image/png;base64,iVBORw0KGgo="
    )
    assert error is None and mime == "image/png" and imagen
    _, _, error = servicio._decodificar_comprobante("data:image/gif;base64,R0lGOD")
    assert "JPG, PNG" in error
    _, _, error = servicio._decodificar_comprobante("no-base64!!")
    assert error


def test_normalizar_filtros_tolera_variantes():
    from app.services import asistente_datos as datos

    filtros = datos._normalizar_filtros(
        {"estado": "activas", "tipo": "gastos", "texto": "luz"}
    )
    assert filtros == {"estado": "ACTIVA", "tipo": "GASTO", "texto": "luz"}


def test_ticket_sin_token():
    respuesta = _cliente().post("/asistente/ticket", json={"imagen": "x"})
    assert respuesta.status_code == 401


def test_ticket_imagen_invalida(_app):
    payload, status = asistente_service.analizar_ticket(1, "Ana", "no-es-imagen")
    assert status == 400
    assert payload["ok"] is False


def test_json_ticket_lee_productos():
    texto = (
        '{"tipo":"GASTO","total":83,"comercio":"La Estrella","fecha":null,'
        '"productos":[{"nombre":"Leche","cantidad":2,"precio":25.5}]}'
    )
    leido = asistente_service._json_ticket(texto)
    assert leido["tipo"] == "GASTO"
    assert leido["total"] == 83
    assert leido["productos"][0]["nombre"] == "Leche"
    assert asistente_service._json_ticket("no es json") is None
    assert asistente_service._json_ticket('{"tipo":"OTRO","total":5}') is None


def test_ticket_propone_transaccion(_app, usuario_id, monkeypatch):
    monkeypatch.setattr(
        "app.services.asistente_service.cliente.completar_vision",
        lambda *a, **k: (
            '{"tipo":"GASTO","total":83,"comercio":"La Estrella","fecha":null,'
            '"productos":[{"nombre":"Leche","cantidad":2,"precio":25.5}]}'
        ),
    )
    # La resolución de categoría usa el usuario del JWT; aquí solo probamos el armado.
    monkeypatch.setattr(
        "app.services.asistente_datos._resolver_categoria",
        lambda cartera_id, valor: (10, None),
    )
    payload, status = asistente_service.analizar_ticket(
        usuario_id, "Ana", "data:image/png;base64,AAAA", cartera=1
    )
    assert status == 200
    data = payload["data"]
    assert data["propuesta"] is not None
    assert "La Estrella" in data["contenido"]
    asistente_service.eliminar_hilo(usuario_id, data["hiloId"])
