"""Carga datos demo para los paneles de ADMIN y TRABAJADOR.

Uso (desde Backend_FinanzaApp):
    DYLD_LIBRARY_PATH=/opt/homebrew/opt/openssl@3/lib \
        ./venv/bin/python scripts/datos_paneles_staff.py

Genera:
  - Tickets de soporte variados (estado, prioridad, categoría) creados por clientes.
  - Asignaciones a trabajadores/admin y respuestas de la conversación.
  - Comentarios del buzón de la landing.

Es idempotente: no repite un ticket cuyo (autor, asunto) ya exista, ni un
comentario con el mismo (nombre, texto).
"""

import random
import re
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

from sqlalchemy import text

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.extensions import db
from app.models import (
    AsignacionTicket,
    ComentarioLanding,
    RespuestaTicket,
    Ticket,
    Usuario,
)

# (autor, asunto, descripcion, categoria, prioridad, estado, dias_atras)
TICKETS = [
    (
        "vanesa.reamunoz12@gmail.com",
        "No puedo registrar una transacción",
        "Al guardar un gasto me aparece un error y no se registra el movimiento.",
        "CARTERA",
        "ALTA",
        "EN_PROCESO",
        3,
    ),
    (
        "dieguinojair@gmail.com",
        "El reporte PDF sale sin datos",
        "Descargo el reporte de mi cartera y aparece vacío aunque tengo movimientos.",
        "CARTERA",
        "MEDIA",
        "ABIERTO",
        1,
    ),
    (
        "83322@alumnos.utleon.edu.mx",
        "No me llega el correo de invitación",
        "Invitée a un colaborador pero nunca le llegó el correo para unirse.",
        "CUENTA",
        "MEDIA",
        "EN_PROCESO",
        6,
    ),
    (
        "aideecasillas14@gmail.com",
        "Cobro duplicado en pago recurrente",
        "Se registró dos veces el pago mensual de la renta.",
        "PAGOS",
        "URGENTE",
        "CERRADO",
        10,
    ),
    (
        "javier@dominio.com",
        "No puedo cerrar un periodo",
        "El botón de cierre de mes no hace nada cuando lo presiono.",
        "CARTERA",
        "ALTA",
        "CERRADO",
        15,
    ),
    (
        "ricardoalonsomedina99@gmail.com",
        "Olvidé mi contraseña",
        "No logro entrar porque olvidé la contraseña y el correo no llega.",
        "CUENTA",
        "ALTA",
        "CERRADO",
        20,
    ),
    (
        "cesar@gmail.com",
        "Sugerencia para el asistente",
        "Sería útil que el asistente recuerde mis últimas carteras.",
        "GENERAL",
        "BAJA",
        "ABIERTO",
        2,
    ),
    (
        "vanesa.reamunoz12@gmail.com",
        "Error al invitar colaborador",
        "Marca error de correo inválido con un correo que sí existe.",
        "ERROR",
        "MEDIA",
        "EN_PROCESO",
        8,
    ),
    (
        "dieguinojair@gmail.com",
        "¿Cómo comparto una cartera?",
        "Quiero agregar a mi pareja a la cartera de la casa, ¿cómo le hago?",
        "GENERAL",
        "BAJA",
        "CERRADO",
        25,
    ),
    (
        "aideecasillas14@gmail.com",
        "Ajustes no guarda mis preferencias",
        "Cambio el tema y al recargar vuelve al anterior.",
        "CUENTA",
        "MEDIA",
        "CERRADO",
        32,
    ),
    (
        "83322@alumnos.utleon.edu.mx",
        "La gráfica de gastos no carga",
        "En el resumen de mi cartera la gráfica se queda cargando.",
        "ERROR",
        "ALTA",
        "EN_PROCESO",
        5,
    ),
    (
        "javier@dominio.com",
        "Duda con cargos por transferencia",
        "Quiero saber si se cobra comisión al registrar aportaciones.",
        "PAGOS",
        "BAJA",
        "EN_PROCESO",
        12,
    ),
]

# Respuestas simuladas por estado (staff -> cliente).
RESPUESTAS_STAFF = {
    "EN_PROCESO": "Estamos revisando tu caso y te confirmamos en cuanto tengamos novedades.",
    "CERRADO": "El problema quedó corregido en el último despliegue. ¿Nos confirmas?",
}
RESPUESTA_CLIENTE = "Muchas gracias, quedó solucionado."

COMENTARIOS = [
    (
        "María López",
        "maria.lopez@example.com",
        "La app me encantó, muy fácil de usar para llevar el gasto de la casa.",
        "COMPLETADO",
        9,
    ),
    (
        "Jorge Ramírez",
        "jorge.ramirez@example.com",
        "¿Tienen versión de escritorio? Me gustaría verlo en mi laptop.",
        "PENDIENTE",
        4,
    ),
    (
        "Ana Torres",
        "ana.torres@example.com",
        "Los reportes me ayudaron a ahorrar este mes. Excelente trabajo.",
        "COMPLETADO",
        18,
    ),
    (
        "Luis Hernández",
        "luis.hdz@example.com",
        "Sería bueno poder exportar a Excel además de PDF.",
        "EN_PROCESO",
        6,
    ),
    (
        "Fernanda Ruiz",
        "fer.ruiz@example.com",
        "No pude registrarme con mi correo del trabajo, ¿es normal?",
        "PENDIENTE",
        1,
    ),
    (
        "Carlos Méndez",
        "carlos.mendez@example.com",
        "Me gustaría invitar a mi familia sin que todos vean mi sueldo.",
        "EN_PROCESO",
        11,
    ),
]


def _usuario(correo):
    return db.session.execute(
        db.select(Usuario).where(Usuario.correo == correo)
    ).scalar_one_or_none()


def _staff():
    return db.session.execute(
        db.select(Usuario)
        .where(
            Usuario.rolGlobal.in_(("ADMIN", "TRABAJADOR")),
            Usuario.estado == "ACTIVO",
        )
        .order_by(Usuario.idUsuario)
    ).scalars().all()


def _hora(dia, hora, minuto=0):
    return datetime(dia.year, dia.month, dia.day, hora, minuto)


def crear_tickets(staff):
    hoy = date.today()
    creados = 0
    rng = random.Random(20261206)

    for indice, (correo, asunto, descripcion, categoria, prioridad, estado, dias) in enumerate(
        TICKETS
    ):
        autor = _usuario(correo)
        if not autor:
            print(f"  [SALTADO] no existe {correo}")
            continue

        existe = db.session.execute(
            db.select(Ticket.idTicket).where(
                Ticket.usuarioId == autor.idUsuario,
                Ticket.asunto == asunto,
            )
        ).scalar_one_or_none()
        if existe:
            continue

        dia = hoy - timedelta(days=dias)
        creado = _hora(dia, rng.randint(8, 18), rng.randint(0, 59))
        ticket = Ticket(
            usuarioId=autor.idUsuario,
            asunto=asunto,
            descripcion=descripcion,
            categoria=categoria,
            prioridad=prioridad,
            estado=estado,
            fechaCreacion=creado,
        )
        db.session.add(ticket)
        db.session.flush()

        trabajador = staff[indice % len(staff)]
        respuestas = []
        cierre = None

        if estado in ("EN_PROCESO", "CERRADO"):
            asignado = creado + timedelta(hours=rng.randint(1, 6))
            es_actual = estado == "EN_PROCESO"
            if estado == "CERRADO":
                cierre = asignado + timedelta(hours=rng.randint(2, 40))
            db.session.add(
                AsignacionTicket(
                    ticketId=ticket.idTicket,
                    trabajadorId=trabajador.idUsuario,
                    fechaInicio=asignado,
                    fechaFin=None if es_actual else cierre,
                    esActual=es_actual,
                    observaciones="Asignado desde el panel de soporte.",
                )
            )
            respuesta = RespuestaTicket(
                ticketId=ticket.idTicket,
                usuarioId=trabajador.idUsuario,
                mensaje=RESPUESTAS_STAFF[estado],
                fechaCreacion=asignado + timedelta(hours=1),
            )
            respuestas.append(respuesta)

            if estado == "CERRADO":
                respuestas.append(
                    RespuestaTicket(
                        ticketId=ticket.idTicket,
                        usuarioId=autor.idUsuario,
                        mensaje=RESPUESTA_CLIENTE,
                        fechaCreacion=min(cierre, asignado + timedelta(hours=3)),
                    )
                )
        else:
            cierre = None

        for respuesta in respuestas:
            db.session.add(respuesta)

        if cierre is not None:
            ticket.fechaCierre = cierre
            ticket.fechaActualizacion = cierre
        else:
            ticket.fechaActualizacion = creado + timedelta(hours=1)

        creados += 1

    return creados


def _estados_comentario_permitidos():
    """Lee del esquema qué estados acepta COMENTARIO_LANDING (varía por BD)."""
    definicion = db.session.execute(
        text(
            "SELECT definition FROM sys.check_constraints "
            "WHERE name = 'CK_COMENTARIO_LANDING_estado'"
        )
    ).scalar_one_or_none()
    if not definicion:
        return ["PENDIENTE", "EN_PROCESO", "COMPLETADO"]
    valores = set(re.findall(r"'([A-Z_]+)'", definicion)) - {"ARCHIVADO"}
    return sorted(valores) or ["PENDIENTE"]


def crear_comentarios():
    hoy = date.today()
    permitidos = _estados_comentario_permitidos()
    creados = 0
    for indice, (nombre, correo, texto, estado, dias) in enumerate(COMENTARIOS):
        existe = db.session.execute(
            db.select(ComentarioLanding.idComentario).where(
                ComentarioLanding.nombre == nombre,
                ComentarioLanding.comentario == texto,
            )
        ).scalar_one_or_none()
        if existe:
            continue
        estado_final = (
            estado if estado in permitidos else permitidos[indice % len(permitidos)]
        )
        db.session.add(
            ComentarioLanding(
                nombre=nombre,
                correo=correo,
                comentario=texto,
                ip="190.0.0.1",
                fechaCreacion=_hora(hoy - timedelta(days=dias), 10, 30),
                estado=estado_final,
            )
        )
        creados += 1
    return creados


def main():
    app = create_app()
    with app.app_context():
        staff = _staff()
        if not staff:
            print("No hay usuarios ADMIN/TRABAJADOR activos.")
            return

        tickets = crear_tickets(staff)
        comentarios = crear_comentarios()
        db.session.commit()

        print("Resumen paneles staff")
        print(f"  Tickets nuevos: {tickets}")
        print(f"  Comentarios nuevos: {comentarios}")


if __name__ == "__main__":
    main()
