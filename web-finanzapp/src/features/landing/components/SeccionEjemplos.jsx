import { Box, Stack, Typography } from '@mui/material'
import { EJEMPLOS, contenedor } from '../constantes/constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import IlustracionEjemplo from './IlustracionEjemplo.jsx'
import Revelar from '../../../components/ui/Revelar.jsx'
import TarjetaLanding from './TarjetaLanding.jsx'

export default function SeccionEjemplos() {
  return (
    <Box
      component="section"
      id="ejemplos"
      sx={{
        ...contenedor,
        py: { xs: 6, md: 9 },
        borderTop: '1px solid var(--color-borde)',
      }}
    >
      <EncabezadoSeccion
        etiqueta="Carteras"
        titulo="Una cartera para cada plan"
        texto="Elige el tipo de cartera según lo que quieras organizar."
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 2.5,
          mt: 4,
        }}
      >
        {EJEMPLOS.map(({ titulo, ilustracion, descripcion, ejemplos }, indice) => (
          <Revelar key={titulo} delay={indice * 90} sx={{ height: '100%' }}>
            <TarjetaLanding>
              <Box
                sx={{
                  borderRadius: 'var(--radio-md)',
                  backgroundColor: 'var(--color-superficie-suave)',
                  p: 1,
                }}
              >
                <IlustracionEjemplo tipo={ilustracion} />
              </Box>
              <Typography sx={{ mt: 2, fontWeight: 700 }}>{titulo}</Typography>
              <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
                {descripcion}
              </Typography>
              <Stack spacing={0.75} sx={{ mt: 2 }}>
                {ejemplos.map((ejemplo) => (
                  <Typography
                    key={ejemplo}
                    variant="body2"
                    sx={{ color: 'var(--color-texto-secundario)' }}
                  >
                    · {ejemplo}
                  </Typography>
                ))}
              </Stack>
            </TarjetaLanding>
          </Revelar>
        ))}
      </Box>
    </Box>
  )
}
