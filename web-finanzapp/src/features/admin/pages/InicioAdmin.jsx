import { Box, Typography } from '@mui/material'

export default function InicioAdmin() {
  return (
    <Box>
      <Typography variant="h1">Panel de administración</Typography>
      <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
        El espacio de administración está listo para integrar sus funcionalidades.
      </Typography>
    </Box>
  )
}