import { Box, Typography } from '@mui/material'
import { BLANCO, PASOS, PETROLEO, contenedor } from '../constantes/constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import Revelar from '../../../components/ui/Revelar.jsx'
import TarjetaLanding from './TarjetaLanding.jsx'

export default function SeccionPasos() {
  return (
    <Box
      component="section"
      sx={{ backgroundColor: PETROLEO, color: BLANCO }}
    >
      <Box sx={{ ...contenedor, py: { xs: 8, md: 10 } }}>
        <EncabezadoSeccion
          etiqueta="Empezar"
          titulo="Así de fácil es empezar"
          texto="Tres pasos y tu cartera queda lista."
          oscuro
        />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 2.5,
            mt: 4,
          }}
        >
          {PASOS.map((paso, indice) => (
            <Revelar key={paso.numero} delay={indice * 90} sx={{ height: '100%' }}>
              <TarjetaLanding
                sx={{
                  backgroundColor: BLANCO,
                  color: PETROLEO,
                  borderColor: 'transparent',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '2rem',
                    fontWeight: 800,
                    lineHeight: 1,
                    color: 'var(--paleta-terracota)',
                  }}
                >
                  {paso.numero}
                </Typography>
                <Typography sx={{ mt: 2, fontWeight: 700 }}>{paso.titulo}</Typography>
                <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
                  {paso.texto}
                </Typography>
              </TarjetaLanding>
            </Revelar>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
