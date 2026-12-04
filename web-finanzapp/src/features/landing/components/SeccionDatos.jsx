import { Box, Typography } from '@mui/material'
import {BLANCO,BORDE_SOBRE_OSCURO,DATOS,PETROLEO,TEXTO_SOBRE_OSCURO,contenedor,} from '../constantes/constantes.js'
import Revelar from '../../../components/ui/Revelar.jsx'

export default function SeccionDatos() {
  return (
    <Box
      component="section"
      sx={{
        backgroundColor: PETROLEO,
        color: BLANCO,
        borderBottom: `1px solid ${BORDE_SOBRE_OSCURO}`,
      }}
    >
      <Box
        sx={{
          ...contenedor,
          py: { xs: 5, md: 6 },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: { xs: 0, sm: 3 },
        }}
      >
        {DATOS.map((dato, indice) => (
          <Revelar key={dato.texto} delay={indice * 90}>
            <Box
              sx={{
                py: { xs: 2.5, sm: 0 },
                textAlign: { xs: 'center', sm: 'left' },
                borderTop: {
                  xs: indice === 0 ? 'none' : `1px solid ${BORDE_SOBRE_OSCURO}`,
                  sm: 'none',
                },
                pl: { sm: indice === 0 ? 0 : 3 },
                borderLeft: {
                  sm: indice === 0 ? 'none' : `1px solid ${BORDE_SOBRE_OSCURO}`,
                },
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: '2rem', md: '2.75rem' },
                  fontWeight: 800,
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                  color: 'var(--color-acento)',
                }}
              >
                {dato.valor}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, color: TEXTO_SOBRE_OSCURO }}>
                {dato.texto}
              </Typography>
            </Box>
          </Revelar>
        ))}
      </Box>
    </Box>
  )
}
