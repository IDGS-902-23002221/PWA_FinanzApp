import { Box, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { VIDEO_DEMO, contenedor } from '../constantes/constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import Revelar from '../../../components/ui/Revelar.jsx'

export default function SeccionDemostracion() {
  return (
    <Box
      component="section"
      id="demostracion"
      sx={{
        ...contenedor,
        py: { xs: 6, md: 9 },
        borderTop: '1px solid var(--color-borde)',
      }}
    >
      <EncabezadoSeccion
        etiqueta="En la práctica"
        titulo="Así se siente tener tus cuentas en orden"
        texto="Planea, registra y comparte tus gastos sin perder el control."
      />
      <Revelar distancia={32} sx={{ mt: 4 }}>
        <Tarjeta
          sx={{
            p: { xs: 1, sm: 1.5 },
          }}
        >
          <Box
            component="iframe"
            src={VIDEO_DEMO}
            title="Video de cómo funciona FinanzApp"
            loading="lazy"
            allow="encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sx={{
              display: 'block',
              width: '100%',
              aspectRatio: '16 / 9',
              border: 0,
              borderRadius: 'var(--radio-sm)',
            }}
          />
        </Tarjeta>
      </Revelar>
      <Typography
        variant="caption"
        sx={{ display: 'block', mt: 1.5, color: 'var(--color-texto-secundario)' }}
      >
        FinanzApp
      </Typography>
    </Box>
  )
}
