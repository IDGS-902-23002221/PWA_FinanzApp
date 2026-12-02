import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.services import cartera_detalle_service
from app.utils.serializers import iniciales


def test_detalle_cartera_requiere_token():
    app = create_app()
    cliente = app.test_client()
    respuesta = cliente.get("/carteras/1")
    assert respuesta.status_code == 401
    assert respuesta.is_json


def test_ruta_periodos_registrada():
    app = create_app()
    rutas = {regla.rule for regla in app.url_map.iter_rules()}
    assert "/carteras/<int:idCartera>/periodos" in rutas


def test_periodos_requiere_token():
    app = create_app()
    cliente = app.test_client()
    respuesta = cliente.get("/carteras/1/periodos")
    assert respuesta.status_code == 401
    assert respuesta.is_json


def test_iniciales_colaborador():
    class UsuarioFalso:
        nombreUsuario = "Vanesa"
        apaterno = "Rea"

    assert iniciales(UsuarioFalso()) == "VR"


def test_colaboradores_reutiliza_filas_cargadas():
    class UsuarioFalso:
        idUsuario = 7
        nombreUsuario = "Vanesa"
        apaterno = "Rea"

    class MiembroFalso:
        rol = "CONTRIBUYENTE"

    esperado = [
        {
            "idUsuario": 7,
            "nombre": "Vanesa Rea",
            "iniciales": "VR",
            "rol": "COLABORADOR",
        }
    ]
    assert (
        cartera_detalle_service.colaboradores(1, [(MiembroFalso(), UsuarioFalso())])
        == esperado
    )


def test_rango_vacio_es_none():
    assert cartera_detalle_service._validar_rango(None, None) is None


def test_rango_rechaza_fechas_invertidas():
    import pytest

    with pytest.raises(ValueError):
        cartera_detalle_service._validar_rango("2026-03-01", "2026-01-01")


def test_rango_rechaza_formato_invalido():
    import pytest

    with pytest.raises(ValueError):
        cartera_detalle_service._validar_rango("01/01/2026", None)
