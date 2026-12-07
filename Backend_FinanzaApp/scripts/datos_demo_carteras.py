"""Carga datos demo realistas dentro de las carteras de un grupo de usuarios.

Uso (desde Backend_FinanzaApp):
    DYLD_LIBRARY_PATH=/opt/homebrew/opt/openssl@3/lib \
        ./venv/bin/python scripts/datos_demo_carteras.py

Qué hace:
  - Si un usuario no tiene ninguna cartera ACTIVA, le crea una con nombre/tipo realista.
  - Para cada cartera ACTIVA de esos usuarios, rellena hasta MIN_MOVIMIENTOS
    transacciones (ingresos y gastos) repartidas en los últimos 6 meses.
  - Genera/asigna los periodos mensuales correspondientes.

Es idempotente: si una cartera ya tiene MIN_MOVIMIENTOS o más, no la toca.
"""

import random
import sys
from calendar import monthrange
from datetime import date, datetime, timedelta
from decimal import Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.extensions import db
from app.models import (
    Cartera,
    Categoria,
    MiembroCartera,
    Periodo,
    Transaccion,
    Usuario,
)
from app.services import cartera_service

MIN_MOVIMIENTOS = 12
MESES_ATRAS = 6
MESES = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
]

# Cartera a crear solo si el usuario CLIENTE no tiene ninguna ACTIVA.
CARTERA_POR_DEFECTO = {
    "dieguinojair@gmail.com": {
        "nombre": "Gastos Diego",
        "tipo": "HOGAR",
        "presupuesto": 15000,
        "descripcion": "Gastos y ahorro del hogar.",
    },
    "vanesa.reamunoz12@gmail.com": {
        "nombre": "Familia Muñoz",
        "tipo": "HOGAR",
        "presupuesto": 25000,
        "descripcion": "Gastos compartidos de la familia.",
    },
}

USUARIOS = [
    "admin@dominio.com",
    "jesus.hernandez@finanzapp.com",
    "rosa.alarcon@finanzapp.com",
    "alarcon.damn@gmail.com",
    "chuy@gmail.com",
    "vanesa.reamunoz12@gmail.com",
    "dieguinojair@gmail.com",
    "83322@alumnos.utleon.edu.mx",
    "aideecasillas14@gmail.com",
    "javier@dominio.com",
]

# Rango de montos y descripciones por categoría de gasto.
GASTOS = {
    "Alimentos": (200, 1500, ["Despensa", "Supermercado", "Comida", "Frutas y verduras"]),
    "Transporte": (80, 800, ["Gasolina", "Uber", "Transporte público", "Estacionamiento"]),
    "Servicios": (200, 1200, ["Luz CFE", "Agua", "Internet", "Teléfono"]),
    "Vivienda": (1500, 5000, ["Renta", "Mantenimiento", "Muebles"]),
    "Salud": (200, 2000, ["Farmacia", "Consulta médica", "Análisis"]),
    "Educación": (500, 4000, ["Colegiatura", "Útiles escolares", "Curso"]),
    "Ocio": (150, 1200, ["Cine", "Restaurante", "Salida"]),
    "Compras": (300, 2500, ["Ropa", "Calzado", "Electrónico"]),
    "Otros": (100, 1000, ["Varios"]),
}
INGRESO_DESCRIPCIONES = ["Aportación mensual", "Ahorro", "Depósito"]
METODOS_PAGO = ["EFECTIVO", "TARJETA", "TRANSFERENCIA"]


def _carteras_activas(usuario):
    return db.session.execute(
        db.select(Cartera)
        .join(MiembroCartera, MiembroCartera.carteraId == Cartera.idCartera)
        .where(
            MiembroCartera.usuarioId == usuario.idUsuario,
            MiembroCartera.estado == "ACTIVO",
            Cartera.estado == "ACTIVA",
        )
        .order_by(Cartera.idCartera)
    ).scalars().all()


def _crear_cartera(usuario):
    datos = CARTERA_POR_DEFECTO.get(usuario.correo)
    if not datos:
        return None

    cartera = Cartera(
        nombre=datos["nombre"],
        descripcion=datos["descripcion"],
        presupuestoInicial=Decimal(str(datos["presupuesto"])),
        tipo=datos["tipo"],
        estado="ACTIVA",
    )
    db.session.add(cartera)
    db.session.flush()
    db.session.add(
        MiembroCartera(
            carteraId=cartera.idCartera,
            usuarioId=usuario.idUsuario,
            rol="ADMIN",
            estado="ACTIVO",
        )
    )
    db.session.flush()
    print(f"  + Cartera creada: '{cartera.nombre}' ({cartera.tipo})")
    return cartera


def _rango_efectivo(cartera):
    hoy = date.today()
    desde = hoy.replace(day=1) - timedelta(days=1)
    for _ in range(MESES_ATRAS - 1):
        desde = desde.replace(day=1) - timedelta(days=1)

    inicio = desde
    fin = hoy
    if cartera.fechaInicio and cartera.fechaInicio > inicio:
        inicio = cartera.fechaInicio
    if cartera.fechaFin and cartera.fechaFin < fin:
        fin = cartera.fechaFin
    if fin < inicio:
        return None, None
    return inicio, fin


def _generar_movimientos(cartera, usuario, faltan, categorias):
    inicio, fin = _rango_efectivo(cartera)
    if not inicio or not fin:
        return 0

    rng = random.Random(cartera.idCartera * 7919 + usuario.idUsuario)
    dias = (fin - inicio).days
    gastos = [c for c in categorias if c.tipo in ("GASTO", "AMBOS")]
    ingreso_cat = next((c for c in categorias if c.tipo == "INGRESO"), None)

    creadas = 0
    for i in range(faltan):
        proporcion = (i + 0.5) / faltan
        fecha_dia = inicio + timedelta(days=int(dias * proporcion))
        fecha = datetime(
            fecha_dia.year,
            fecha_dia.month,
            fecha_dia.day,
            rng.randint(8, 20),
            rng.randint(0, 59),
        )

        es_ingreso = i % 4 == 0 or ingreso_cat is None
        if es_ingreso and ingreso_cat is not None:
            monto = rng.choice([1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000])
            categoria = ingreso_cat
            descripcion = rng.choice(INGRESO_DESCRIPCIONES)
            tipo = "INGRESO"
        else:
            categoria = rng.choice(gastos)
            minimo, maximo, opciones = GASTOS.get(
                categoria.nombre, (100, 1000, ["Varios"])
            )
            monto = rng.randrange(minimo, maximo + 1, 50)
            descripcion = rng.choice(opciones)
            tipo = "GASTO"

        db.session.add(
            Transaccion(
                carteraId=cartera.idCartera,
                usuarioId=usuario.idUsuario,
                categoriaId=categoria.idCategoria,
                tipo=tipo,
                monto=Decimal(str(monto)),
                descripcion=descripcion,
                metodoPago=rng.choice(METODOS_PAGO),
                estado="ACTIVO",
                fechaTransaccion=fecha,
            )
        )
        creadas += 1
    return creadas


def _asignar_periodos(cartera):
    periodos = db.session.execute(
        db.select(Periodo).where(Periodo.carteraId == cartera.idCartera)
    ).scalars().all()

    pendientes = db.session.execute(
        db.select(Transaccion).where(
            Transaccion.carteraId == cartera.idCartera,
            Transaccion.periodoId.is_(None),
        )
    ).scalars().all()

    for transaccion in pendientes:
        dia = transaccion.fechaTransaccion.date()
        asignado = None
        for periodo in periodos:
            if periodo.fechaInicio <= dia <= periodo.fechaFin:
                asignado = periodo
                break

        # Si el mes ya existe como periodo, úsalo aunque la fecha quede fuera.
        if asignado is None:
            for periodo in periodos:
                if (
                    periodo.fechaInicio.year == dia.year
                    and periodo.fechaInicio.month == dia.month
                ):
                    asignado = periodo
                    break

        # Como último recurso crea el periodo del mes del movimiento.
        if asignado is None:
            nombre = f"{MESES[dia.month - 1]} {dia.year}"
            asignado = Periodo(
                carteraId=cartera.idCartera,
                nombre=nombre,
                fechaInicio=dia.replace(day=1),
                fechaFin=dia.replace(day=monthrange(dia.year, dia.month)[1]),
                estado="ACTIVO",
            )
            db.session.add(asignado)
            db.session.flush()
            periodos.append(asignado)

        transaccion.periodoId = asignado.idPeriodo


def _reparar_periodos(carteras):
    for cartera in carteras:
        _asignar_periodos(cartera)
    db.session.flush()


def main():
    app = create_app()
    with app.app_context():
        categorias = db.session.execute(
            db.select(Categoria).where(
                Categoria.carteraId.is_(None),
                Categoria.estado == "ACTIVA",
            )
        ).scalars().all()
        if not categorias:
            print("No hay categorías globales. Ejecuta primero seed.py.")
            return

        procesadas = set()
        carteras_procesadas = []
        total_creadas = 0
        total_movimientos = 0

        for correo in USUARIOS:
            usuario = db.session.execute(
                db.select(Usuario).where(Usuario.correo == correo)
            ).scalar_one_or_none()
            if not usuario:
                print(f"[SALTADO] No existe el usuario {correo}")
                continue
            if usuario.rolGlobal != "CLIENTE":
                print(
                    f"[SALTADO] {correo} es {usuario.rolGlobal}; "
                    "las carteras son solo para clientes."
                )
                continue

            print(f"\nUsuario {correo} (id={usuario.idUsuario})")
            carteras = _carteras_activas(usuario)
            if not carteras:
                nueva = _crear_cartera(usuario)
                if nueva:
                    db.session.flush()
                    carteras = [nueva]
                    total_creadas += 1

            for cartera in carteras:
                if cartera.idCartera in procesadas:
                    continue
                procesadas.add(cartera.idCartera)
                carteras_procesadas.append(cartera)

                existentes = db.session.execute(
                    db.select(db.func.count())
                    .select_from(Transaccion)
                    .where(Transaccion.carteraId == cartera.idCartera)
                ).scalar_one()
                if existentes >= MIN_MOVIMIENTOS:
                    print(
                        f"  = '{cartera.nombre}' ya tiene {existentes} movimientos."
                    )
                    continue

                faltan = MIN_MOVIMIENTOS - existentes
                creadas = _generar_movimientos(cartera, usuario, faltan, categorias)
                total_movimientos += creadas
                print(
                    f"  + '{cartera.nombre}': {creadas} movimientos "
                    f"(tenía {existentes})."
                )
                db.session.flush()
                cartera_service.generar_periodos(cartera)
                db.session.flush()
                _asignar_periodos(cartera)

        _reparar_periodos(carteras_procesadas)
        db.session.commit()
        print("\nResumen")
        print(f"  Carteras nuevas: {total_creadas}")
        print(f"  Movimientos agregados: {total_movimientos}")


if __name__ == "__main__":
    main()
