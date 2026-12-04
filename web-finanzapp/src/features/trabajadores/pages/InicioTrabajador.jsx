import { Box, Typography } from '@mui/material'

export default function InicioTrabajador() {
  return (
    <Box>
      <Typography variant="h1">Tickets</Typography>
      <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
        El espacio de trabajo está listo para integrar la gestión de tickets.
      </Typography>
    </Box>
  )
}