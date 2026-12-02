# Backend_FinanzaApp — API REST (Python 3.13 + Flask)

API oficial de FinanzApp.

## Stack obligatorio

- **Python 3.13** + **Flask con Blueprints** (un blueprint por dominio).
- **SQL Server** como base de datos (SQLAlchemy + `pyodbc`).
- **Azure Communication Services Email** para correo transaccional.

## Estructura sugerida

```
Backend_FinanzaApp/
├── app/
│   ├── __init__.py          # create_app() y registro de blueprints
│   ├── extensions.py        # db (SQL Server), jwt
│   ├── routes/              # endpoints delgados: request → servicio → jsonify
│   ├── services/            # lógica de negocio (auth_service, cartera_service)
│   ├── utils/               # seguridad, validacion, respuestas, serializers
│   ├── models/              # entidades SQLAlchemy
├── config.py
├── run.py
├── requirements.txt
└── .env                     # no se versiona
```

## Capas

- `routes/`: solo endpoints. Sin consultas DB ni validaciones.
- `services/`: lógica de negocio y acceso a DB. Devuelve `(payload, status)`.
- `utils/`: `seguridad`, `validacion`, `respuestas`, `serializers`.

## Primeros pasos

```bash
cd Backend_FinanzaApp
python3.13 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask --app run.py run --debug
```

Variables de entorno en `.env` (nunca al repo): cadena de conexión de SQL Server, secretos JWT y credenciales de Azure Email.

> **macOS con ODBC Driver 18:** si al conectar aparece `OpenSSL library could not be loaded`, instala OpenSSL y arranca indicando su ruta:
>
> ```bash
> brew install openssl@3
> DYLD_LIBRARY_PATH=/opt/homebrew/opt/openssl@3/lib flask --app run.py run --debug
> ```
>
> En Linux y Windows no aplica.

## Recuperación de contraseña en desarrollo

- En modo `--debug`, `POST /auth/recuperar` devuelve el código de 6 dígitos en `data.codigo` y lo escribe en la consola con `logger.info`.
- Fuera de debug el código no se expone ni se registra.
- El correo solo se envía si `EMAIL_CONNECTION_STRING` y `EMAIL_REMITENTE` están configurados; si no, se omite y queda una advertencia en el log.
- Para recuperar el código vigente de un correo:

  ```bash
  python scripts/recuperar_codigo.py correo@ejemplo.com
  ```

## Reglas

Ver el `AGENTS.md` raíz (ramas, commits y reglas generales).
