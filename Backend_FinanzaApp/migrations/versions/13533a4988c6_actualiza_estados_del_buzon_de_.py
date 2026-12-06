"""actualiza estados del buzon de comentarios

Revision ID: 13533a4988c6
Revises: e59d69261688
Create Date: 2026-12-05 13:10:33.627499

"""
from alembic import op


# revision identifiers, used by Alembic.
revision = '13533a4988c6'
down_revision = 'e59d69261688'
branch_labels = None
depends_on = None


def upgrade():
    op.drop_constraint(
        "CK_COMENTARIO_LANDING_estado",
        "COMENTARIO_LANDING",
        type_="check",
    )
    op.execute(
        "UPDATE COMENTARIO_LANDING SET estado = 'COMPLETADO' "
        "WHERE estado = 'ATENDIDO'"
    )
    op.create_check_constraint(
        "CK_COMENTARIO_LANDING_estado",
        "COMENTARIO_LANDING",
        "estado IN ('PENDIENTE', 'EN_PROCESO', 'COMPLETADO', 'ARCHIVADO')",
    )


def downgrade():
    op.drop_constraint(
        "CK_COMENTARIO_LANDING_estado",
        "COMENTARIO_LANDING",
        type_="check",
    )
    op.execute(
        "UPDATE COMENTARIO_LANDING SET estado = 'ATENDIDO' "
        "WHERE estado IN ('EN_PROCESO', 'COMPLETADO')"
    )
    op.create_check_constraint(
        "CK_COMENTARIO_LANDING_estado",
        "COMENTARIO_LANDING",
        "estado IN ('PENDIENTE', 'ATENDIDO', 'ARCHIVADO')",
    )
