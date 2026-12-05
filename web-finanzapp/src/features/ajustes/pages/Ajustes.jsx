import { Box, Stack, Typography } from '@mui/material'
import FormularioPerfil from '../components/FormularioPerfil.jsx'
import FormularioSeguridad from '../components/FormularioSeguridad.jsx'
import Preferencias from '../components/Preferencias.jsx'
import ZonaRiesgo from '../components/ZonaRiesgo.jsx'

function Ajustes() {
  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1">Ajustes</Typography>
        <Typography
          sx={{
            mt: 0.75,
            maxWidth: 620,
            fontSize: '0.875rem',
            color: 'var(--color-texto-secundario)',
          }}
        >
          Actualiza tus datos, tu contraseña y tus preferencias de la cuenta.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            lg: 'repeat(2, minmax(0, 1fr))',
          },
          alignItems: 'start',
          gap: 2.5,
        }}
      >
        <FormularioPerfil />
        <Preferencias />
        <FormularioSeguridad />
        <ZonaRiesgo />
      </Box>
    </Stack>
  )
}

export default Ajustes
