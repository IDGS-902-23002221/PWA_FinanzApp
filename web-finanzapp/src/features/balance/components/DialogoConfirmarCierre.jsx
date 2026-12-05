import { Button, Typography } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'

export default function DialogoConfirmarCierre({ abierto, cerrando,onCerrar, onConfirmar,
}) {
  let textoConfirmar = 'Sí, cerrar'
  if (cerrando) {
    textoConfirmar = 'Cerrando...'
  }

  return (
    <DialogoBase
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="¿Cerrar la cartera?"
      acciones={
        <>
          <Button onClick={onCerrar} disabled={cerrando}>
            Cancelar
          </Button>
          <Button
            onClick={onConfirmar}
            color="error"
            variant="contained"
            disabled={cerrando}
          >
            {textoConfirmar}
          </Button>
        </>
      }
    >
      <Typography>
        La cartera quedará finalizada y no se podrán registrar, editar ni eliminar
        movimientos. Esta acción no se puede deshacer.
      </Typography>
    </DialogoBase>
  )
}
