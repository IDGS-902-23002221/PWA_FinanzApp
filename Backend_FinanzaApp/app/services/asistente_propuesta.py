import json
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Propuesta:
    """Acción validada que el usuario debe confirmar antes de ejecutarse."""

    titulo: str
    detalle: str
    args: dict = field(default_factory=dict)

    def args_json(self):
        return json.dumps(self.args, ensure_ascii=False)

    def detalle_guardado(self):
        return f"{self.titulo}: {self.detalle}"
