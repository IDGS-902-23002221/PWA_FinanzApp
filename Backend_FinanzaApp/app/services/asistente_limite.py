"""Límites por segundo, minuto y hora para el asistente, por usuario. En memoria."""

import threading
import time

_SEGUNDO_MAX = 3
_MINUTO_MAX = 30
_HORA_MAX = 300

_estado = {}
_bloqueo = threading.Lock()


def excedido(usuario_id):
    ahora = time.time()
    with _bloqueo:
        marcas = _estado.setdefault(usuario_id, [])
        marcas[:] = [m for m in marcas if m > ahora - 3600]
        if sum(1 for m in marcas if m > ahora - 1) >= _SEGUNDO_MAX:
            return True
        if sum(1 for m in marcas if m > ahora - 60) >= _MINUTO_MAX:
            return True
        if len(marcas) >= _HORA_MAX:
            return True
        marcas.append(ahora)
        return False
