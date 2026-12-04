import { Box, Typography } from '@mui/material'
import { BENEFICIOS, contenedor } from '../constantes/constantes.js'
import Revelar from '../../../components/ui/Revelar.jsx'
import TarjetaLanding from './TarjetaLanding.jsx'

export default function SeccionBeneficios() {
  return (
    <Box
      component="section"
      sx={{
        ...contenedor,
        py: { xs: 8, md: 10 },
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: 2.5,
      }}
    >
      {BENEFICIOS.map(({ titulo, Icono, texto, detalle }, indice) => (
        <Revelar key={titulo} delay={indice * 90} sx={{ height: '100%' }}>
          <TarjetaLanding>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 'var(--radio-md)',
                backgroundColor: 'var(--color-seleccion)',
                color: 'var(--color-seleccion-texto)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icono sx={{ fontSize: 22 }} />
            </Box>
            <Typography sx={{ mt: 2.5, fontWeight: 700, fontSize: '1.1rem' }}>
              {titulo}
            </Typography>
            <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
              {texto}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 2,
                pt: 1.5,
                borderTop: '1px solid var(--color-borde)',
                color: 'var(--color-seleccion-texto)',
                fontWeight: 700,
              }}
            >
              {detalle}
            </Typography>
          </TarjetaLanding>
        </Revelar>
      ))}
    </Box>
  )
}
