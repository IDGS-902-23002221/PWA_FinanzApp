import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.services import admin_service, monitoreo_service


class UsuarioFalso:
    def __init__(self, rol_global):
        self.rolGlobal = rol_global


def _app():
    return create_app()


def _como(monkeypatch, rol_global):
    monkeypatch.setattr(monitoreo_service, "current_user", UsuarioFalso(rol_global))


def _evento(estatus=200, usuario=None, ruta="/carteras"):
    return {
        "ts": "2026-11-30T18:00:00+00:00",
        "request_id": "abc123",
        "metodo": "GET",
        "ruta": ruta,
        "status": estatus,
        "duracion_ms": 12.5,
        "es_5xx": estatus >= 500,
        "usuario_id": usuario,
    }


def _log(path, eventos):
    path.write_text(
        "\n".join(json.dumps(e, ensure_ascii=False) for e in eventos) + "\n",
        encoding="utf-8",
    )


def test_rutas_monitoreo_registradas():
    rutas = {
        (regla.rule, metodo)
        for regla in _app().url_map.iter_rules()
        for metodo in regla.methods
    }
    assert ("/monitoreo/registros", "GET") in rutas
    assert ("/monitoreo/registros.csv", "GET") in rutas


def test_monitoreo_requiere_token():
    cliente = _app().test_client()
    assert cliente.get("/monitoreo/registros").status_code == 401
    assert cliente.get("/monitoreo/registros.csv").status_code == 401


def test_no_admin_no_consulta_registros(monkeypatch):
    _como(monkeypatch, "CLIENTE")
    payload, status = monitoreo_service.obtener_registros()
    assert status == 403
    assert payload["ok"] is False


def test_leer_registros_mas_recientes_primero(monkeypatch, tmp_path):
    archivo = tmp_path / "acceso.log"
    _log(
        archivo,
        [
            _evento(usuario="7"),
            _evento(estatus=404, usuario=None),
            _evento(estatus=500, usuario="7"),
            _evento(ruta="/assets/index-BQ6ckyNk.css"),
            _evento(ruta="/robots933456.txt"),
            _evento(ruta="/monitoreo/registros"),
        ],
    )
    archivo.write_text(archivo.read_text() + "{linea rota\n", encoding="utf-8")
    monkeypatch.setattr(monitoreo_service, "RUTA_LOG_ACCESO", archivo)

    with _app().app_context():
        registros = monitoreo_service.leer_registros()

    # Solo endpoints de la API: fuera los .css y las rutas de la SPA.
    assert [r["estatus"] for r in registros] == [500, 404, 200]
    assert registros[0]["usuario"] == "7"
    assert registros[1]["usuario"] == "Anónimo"
    assert registros[0]["ruta"] == "/carteras"
    assert registros[0]["duracionMs"] == 12.5


def test_leer_registros_sin_archivo(monkeypatch, tmp_path):
    monkeypatch.setattr(monitoreo_service, "RUTA_LOG_ACCESO", tmp_path / "no.log")
    assert monitoreo_service.leer_registros() == []


def test_leer_registros_descarta_linea_cortada_por_el_tamano(monkeypatch, tmp_path):
    archivo = tmp_path / "acceso.log"
    eventos = [_evento(estatus=200 + i) for i in range(20)]
    _log(archivo, eventos)
    # La cola se limita a 600 bytes: el corte debe caer a media línea.
    monkeypatch.setattr(monitoreo_service, "_LECTURA_MAXIMA_BYTES", 600)
    monkeypatch.setattr(monitoreo_service, "RUTA_LOG_ACCESO", archivo)

    with _app().app_context():
        registros = monitoreo_service.leer_registros(limite=5)

    assert 0 < len(registros) < 20
    assert registros[0]["estatus"] == 219
    for registro in registros:
        assert registro["ruta"] == "/carteras"


def test_generar_csv_legible():
    registros = [
        {
            "fechaHora": "2026-11-30T18:00:00+00:00",
            "estatus": 200,
            "metodo": "GET",
            "ruta": "/carteras",
            "usuario": "7",
            "duracionMs": 12.5,
        }
    ]
    lineas = monitoreo_service.generar_csv(registros).splitlines()
    assert lineas[0] == "Fecha y hora,Estatus,Método,Ruta,Usuario,Duración (ms)"
    assert lineas[1].startswith("2026-11-30T18:00:00+00:00,200,GET,/carteras,7,")


def test_metricas_cache_evita_segundo_golpe(monkeypatch):
    admin_service.limpiar_cache_metricas()
    monkeypatch.setattr(admin_service, "current_user", UsuarioFalso("ADMIN"))
    conteos = {"n": 0}

    class SesionConteos:
        def execute(self, _consulta):
            conteos["n"] += 1

            class R:
                def scalar_one(self):
                    return 0

                def scalar_one_or_none(self):
                    return 0

                def scalars(self):
                    return self

                def all(self):
                    return []

            return R()

        def rollback(self):
            pass

    monkeypatch.setattr(admin_service.db, "session", SesionConteos())
    payload1, status1 = admin_service.metricas()
    assert status1 == 200
    primero = conteos["n"]
    assert primero == 3

    payload2, status2 = admin_service.metricas()
    assert status2 == 200
    assert conteos["n"] == primero
    assert payload2 == payload1

    admin_service.metricas(forzar=True)
    assert conteos["n"] == primero + 3
    admin_service.limpiar_cache_metricas()


def _registro(estatus=200, duracion=10.0, usuario="7"):
    return {
        "fechaHora": "2026-11-30T18:00:00+00:00",
        "estatus": estatus,
        "metodo": "GET",
        "ruta": "/carteras",
        "usuario": usuario,
        "duracionMs": duracion,
    }


def test_resumen_sin_registros():
    kpis = monitoreo_service.resumen([])
    assert kpis["total"] == 0
    assert kpis["disponibilidad"] is None
    assert kpis["latenciaP95Ms"] is None


def test_resumen_calcula_salud():
    kpis = monitoreo_service.resumen(
        [
            _registro(duracion=10.0, usuario="7"),
            _registro(duracion=20.0, usuario="8"),
            _registro(duracion=30.0, usuario="7"),
            _registro(estatus=500, duracion=40.0, usuario="Anónimo"),
        ]
    )
    assert kpis["total"] == 4
    assert kpis["disponibilidad"] == 75.0
    assert kpis["errores5xx"] == 1
    assert kpis["latenciaPromedioMs"] == 25.0
    assert kpis["latenciaP95Ms"] == 40.0
    assert kpis["usuariosUnicos"] == 2


def test_resumen_reporta_errores_4xx_aparte():
    kpis = monitoreo_service.resumen(
        [
            _registro(estatus=200),
            _registro(estatus=401),
            _registro(estatus=404),
        ]
    )
    # Los 4xx no son una caída del servicio, pero deben verse en el panel.
    assert kpis["disponibilidad"] == 100.0
    assert kpis["errores4xx"] == 2
    assert kpis["errores5xx"] == 0
