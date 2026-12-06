"""
Inicialización de la aplicación Flask
Implementa el patrón Application Factory (create_app) para configurar e
instanciar el servidor backend de FinanzApp. Se encarga de cargar las
variables de entorno y credenciales desde config.py, inicializar la conexión
a la base de datos SQL Server mediante SQLAlchemy y registrar los modelos y rutas base
"""

from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, g, jsonify, send_from_directory, request
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.extensions import db, jwt, migrate
from app.observabilidad import configurar_logs


def create_app():
    app = Flask(__name__)
    app.config.from_object("config.Config")

    db.init_app(app)
    migrate.init_app(app, db, compare_type=True)
    jwt.init_app(app)
    configurar_logs(app)

    # CORS solo para los orígenes de desarrollo configurados. En producción el
    # SPA lo sirve este mismo Flask (wwwroot), así que no hace falta CORS.
    origenes = {
        origen.strip()
        for origen in app.config.get("CORS_ORIGENES", "").split(",")
        if origen.strip()
    }

    @app.before_request
    def responder_preflight():
        if request.method == "OPTIONS" and request.headers.get("Origin") in origenes:
            return "", 204

    @app.after_request
    def agregar_cors(respuesta):
        origen = request.headers.get("Origin")
        if origen in origenes:
            respuesta.headers["Access-Control-Allow-Origin"] = origen
            respuesta.headers["Access-Control-Allow-Headers"] = (
                "Authorization, Content-Type"
            )
            respuesta.headers["Access-Control-Allow-Methods"] = (
                "GET, POST, PUT, PATCH, DELETE, OPTIONS"
            )
            respuesta.headers["Vary"] = "Origin"
        return respuesta

    from app import models
    from app.routes.admin import admin_bp
    from app.routes.asistente import asistente_bp
    from app.routes.auth import auth_bp
    from app.routes.carteras import carteras_bp
    from app.routes.categorias import categorias_bp
    from app.routes.invitaciones import invitaciones_bp
    from app.routes.miembros import miembros_bp
    from app.routes.notificaciones import notificaciones_bp
    from app.routes.reportes import reportes_bp
    from app.routes.pagos import pagos_bp
    from app.routes.soporte import soporte_bp
    from app.routes.transacciones import transacciones_bp
    from app.routes.comentarios import comentarios_bp

    # Monitoreo del SLA: lo consume la pantalla /admin/monitoreo.
    from app.routes.monitoreo import monitoreo_bp

    app.register_blueprint(admin_bp)
    app.register_blueprint(asistente_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(carteras_bp)
    app.register_blueprint(categorias_bp)
    app.register_blueprint(invitaciones_bp)
    app.register_blueprint(miembros_bp)
    app.register_blueprint(notificaciones_bp)
    app.register_blueprint(reportes_bp)
    app.register_blueprint(pagos_bp)
    app.register_blueprint(soporte_bp)
    app.register_blueprint(transacciones_bp)
    app.register_blueprint(comentarios_bp)
    app.register_blueprint(monitoreo_bp)

    @jwt.user_lookup_loader
    def cargar_usuario(_jwt_header, jwt_data):
        # `sesion_revocada` ya trajo el usuario en la misma consulta.
        usuario = g.get("usuario_jwt")
        if usuario is not None:
            return usuario
        return db.session.get(models.Usuario, int(jwt_data["sub"]))

    @jwt.token_in_blocklist_loader
    def sesion_revocada(_jwt_header, jwt_data):
        sesion_id = jwt_data.get("sid")
        if sesion_id is None:
            return True

        usuario_id = int(jwt_data["sub"])
        fila = db.session.execute(
            db.select(models.SesionUsuario, models.Usuario)
            .join(
                models.Usuario,
                models.Usuario.idUsuario == models.SesionUsuario.usuarioId,
            )
            .where(
                models.SesionUsuario.idSesion == sesion_id,
                models.SesionUsuario.usuarioId == usuario_id,
            )
        ).first()
        if fila is None:
            return True

        sesion, usuario = fila
        if sesion.fechaRevocacion is not None:
            return True

        ahora = datetime.now(timezone.utc).replace(tzinfo=None)
        if sesion.fechaExpiracion <= ahora:
            return True

        g.usuario_jwt = usuario
        return False

    @jwt.unauthorized_loader
    def sin_token(_motivo):
        return jsonify({"ok": False, "mensaje": "Token no proporcionado."}), 401

    @jwt.invalid_token_loader
    def token_invalido(_motivo):
        return jsonify({"ok": False, "mensaje": "Token inválido."}), 401

    @jwt.expired_token_loader
    def token_expirado(_jwt_header, _jwt_payload):
        return jsonify({"ok": False, "mensaje": "Token expirado."}), 401

    @jwt.revoked_token_loader
    def token_revocado(_jwt_header, _jwt_payload):
        return jsonify({"ok": False, "mensaje": "Sesión cerrada o inválida."}), 401

    @app.get("/salud")
    def salud():
        try:
            # Una sola consulta: basta para comprobar la conexión.
            base = db.session.execute(text("SELECT DB_NAME()")).scalar_one()
        except SQLAlchemyError:
            return (
                jsonify(
                    {
                        "ok": False,
                        "db": None,
                        "version": app.config.get("APP_VERSION", "1.0"),
                        "timestamp": datetime.now(timezone.utc).isoformat(),
                        "request_id": getattr(g, "request_id", None),
                    }
                ),
                503,
            )

        return jsonify(
            {
                "ok": True,
                "db": base,
                "version": app.config.get("APP_VERSION", "1.0"),
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "request_id": getattr(g, "request_id", None),
            }
        )

    # Ruta de prueba de la conexión a BD: health check del CI y del despliegue.
    @app.get("/prueba")
    def prueba():
        try:
            base = db.session.execute(text("SELECT DB_NAME()")).scalar_one()
            tablas = db.session.execute(
                text(
                    "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES "
                    "WHERE TABLE_TYPE = 'BASE TABLE'"
                )
            ).scalar_one()
        except SQLAlchemyError:
            return (
                jsonify(
                    {
                        "ok": False,
                        "mensaje": "No se pudo conectar a SQL Server.",
                    }
                ),
                503,
            )

        return jsonify(
            {
                "ok": True,
                "data": {"base": base, "tablas": tablas},
                "mensaje": "Conexión a SQL Server correcta.",
            }
        )

    wwwroot = Path(app.root_path).parent / "wwwroot"

    @app.get("/", defaults={"ruta": ""})
    @app.get("/<path:ruta>")
    def interfaz_web(ruta):
        if ruta and (wwwroot / ruta).is_file():
            return send_from_directory(wwwroot, ruta)

        if (wwwroot / "index.html").is_file():
            return send_from_directory(wwwroot, "index.html")

        return jsonify({"mensaje": "API de FinanzApp funcionando correctamente"})

    return app
