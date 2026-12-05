import PropTypes from 'prop-types'
import { Box, Dialog, DialogActions, DialogContent } from '@mui/material'
import DialogoTitulo from '../molecules/DialogoTitulo.jsx'

// Estructura común de los modales: título con cierre, contenido y acciones.
function DialogoBase({
  abierto = true,
  onCerrar,
  titulo,
  tituloSx,
  children,
  acciones,
  maxWidth = 'xs',
  fullScreen = false,
  dividers = false,
  onSubmit,
}) {
  const contenido = (
    <>
      <DialogContent dividers={dividers}>{children}</DialogContent>
      {acciones != null && (
        <DialogActions sx={{ px: 3, py: 2 }}>{acciones}</DialogActions>
      )}
    </>
  )

  return (
    <Dialog
      open={abierto}
      onClose={onCerrar}
      maxWidth={maxWidth}
      fullWidth
      fullScreen={fullScreen}
    >
      <DialogoTitulo alCerrar={onCerrar} sx={tituloSx}>
        {titulo}
      </DialogoTitulo>

      {onSubmit ? (
        <Box component="form" onSubmit={onSubmit} noValidate sx={{ display: 'contents' }}>
          {contenido}
        </Box>
      ) : (
        contenido
      )}
    </Dialog>
  )
}

DialogoBase.propTypes = {
  abierto: PropTypes.bool,
  onCerrar: PropTypes.func.isRequired,
  titulo: PropTypes.node.isRequired,
  tituloSx: PropTypes.object,
  children: PropTypes.node,
  acciones: PropTypes.node,
  maxWidth: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  fullScreen: PropTypes.bool,
  dividers: PropTypes.bool,
  onSubmit: PropTypes.func,
}

export default DialogoBase
