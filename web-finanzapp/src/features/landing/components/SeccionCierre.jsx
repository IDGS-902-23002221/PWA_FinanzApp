import { Box, Button, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { BLANCO, BORDE_SOBRE_OSCURO,PETROLEO, TEXTO_SOBRE_OSCURO, contenedor,} from '../constantes/constantes.js'

export default function SeccionCierre() {
  return (
    <Box component="section" sx={{ ...contenedor, pb: { xs: 8, md: 10 } }}>
      <Box
        sx={{
          p: { xs: 3, md: 5 },
          backgroundColor: PETROLEO,
          color: BLANCO,
          border: `1px solid ${BORDE_SOBRE_OSCURO}`,
          borderRadius: 'var(--radio-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 3,
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: '1.5rem', md: '2rem' },
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
            }}
          >
            Empieza a organizar tus cuentas hoy
          </Typography>
          <Typography sx={{ mt: 1, color: TEXTO_SOBRE_OSCURO }}>
            Crear tu primera cartera toma menos de un minuto.
          </Typography>
        </Box>
        <Button
          component={RouterLink}
          to="/registro"
          sx={{
            backgroundColor: BLANCO,
            color: PETROLEO,
            fontWeight: 700,
            '&:hover': { backgroundColor: 'var(--color-acento)' },
          }}
        >
          Crear cuenta gratis
        </Button>
      </Box>
    </Box>
  )
}
