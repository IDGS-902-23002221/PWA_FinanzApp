import { Box, Typography } from '@mui/material'
import { BLANCO, TEXTO_SOBRE_OSCURO, sxEncabezado } from '../constantes/constantes.js'

export default function EncabezadoSeccion({ etiqueta, titulo, texto, oscuro = false }) {
  return (
    <Box sx={sxEncabezado}>
      <Typography
        sx={{
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: oscuro ? 'var(--color-acento)' : 'var(--color-seleccion-texto)',
        }}
      >
        {etiqueta}
      </Typography>
      <Typography
        component="h2"
        sx={{
          mt: 1.25,
          fontSize: { xs: '1.75rem', md: '2.25rem' },
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-0.02em',
          color: oscuro ? BLANCO : 'var(--color-texto)',
        }}
      >
        {titulo}
      </Typography>
      <Typography sx={{ mt: 1.5, color: oscuro ? TEXTO_SOBRE_OSCURO : 'var(--color-texto-secundario)' }}>
        {texto}
      </Typography>
    </Box>
  )
}
