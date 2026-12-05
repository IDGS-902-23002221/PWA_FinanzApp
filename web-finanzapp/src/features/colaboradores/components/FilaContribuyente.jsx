import PropTypes from 'prop-types'
import { Box, Chip, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import IconoAvatar from '../../../components/atoms/IconoAvatar.jsx'
import { IconoPapelera } from '../../../components/ui/Iconos.jsx'

export default function FilaContribuyente({ persona, puedeEliminar, onEliminar }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 1.5,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-md)',
      }}
    >
      <IconoAvatar iniciales={persona.iniciales} tamano={40} />

      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontWeight: 600 }} noWrap>
          {persona.nombre}
        </Typography>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mt: 0.5 }}>
          <Chip
            label={persona.rol}
            size="small"
            sx={{
              backgroundColor: 'var(--color-superficie-suave)',
              color: 'var(--color-texto-secundario)',
              fontWeight: 700,
            }}
          />
          <Chip
            label="Activo"
            size="small"
            sx={{
              backgroundColor: 'var(--color-seleccion)',
              color: 'var(--color-texto-secundario)',
              fontWeight: 700,
            }}
          />
        </Stack>
      </Box>

      {puedeEliminar && persona.rol === 'Colaborador' && (
        <Tooltip title="Eliminar contribuyente">
          <IconButton
            onClick={() => onEliminar(persona)}
            aria-label={`Eliminar a ${persona.nombre}`}
            sx={{ color: 'var(--color-texto-terciario)' }}
          >
            <IconoPapelera />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  )
}

FilaContribuyente.propTypes = {
  persona: PropTypes.shape({
    idUsuario: PropTypes.number.isRequired,
    nombre: PropTypes.string.isRequired,
    iniciales: PropTypes.string.isRequired,
    rol: PropTypes.string.isRequired,
  }).isRequired,
  puedeEliminar: PropTypes.bool.isRequired,
  onEliminar: PropTypes.func.isRequired,
}
