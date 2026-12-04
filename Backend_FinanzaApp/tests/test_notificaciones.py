import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app


def _app():
    return create_app()


def test_rutas_notificaciones_registradas():
    app = _app()
    rutas = {
        (regla.rule, metodo)
        for regla in app.url_map.iter_rules()
        for metodo in regla.methods
    }
    assert ("/notificaciones", "GET") in rutas
    assert ("/notificaciones/leidas", "PUT") in rutas
    assert ("/notificaciones/<int:idNotificacion>/leida", "PUT") in rutas


def test_notificaciones_requieren_token():
    app = _app()
    cliente = app.test_client()
    assert cliente.get("/notificaciones").status_code == 401
    assert cliente.put("/notificaciones/leidas").status_code == 401
    assert cliente.put("/notificaciones/1/leida").status_code == 401
