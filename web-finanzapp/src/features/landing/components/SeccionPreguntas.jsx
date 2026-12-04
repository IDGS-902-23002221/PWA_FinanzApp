import { Accordion, AccordionDetails, AccordionSummary, Box, Stack, Typography } from '@mui/material'
import { PREGUNTAS, contenedor } from '../constantes/constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import IconoAcordeon from './IconoAcordeon.jsx'

export default function SeccionPreguntas() {
  return (
    <Box
      component="section"
      id="dudas"
      sx={{
        ...contenedor,
        py: { xs: 6, md: 9 },
        borderTop: '1px solid var(--color-borde)',
      }}
    >
      <EncabezadoSeccion
        etiqueta="Dudas"
        titulo="Preguntas frecuentes"
        texto="Lo que más nos preguntan antes de empezar."
      />
      <Stack spacing={1.5} sx={{ mt: 4 }}>
        {PREGUNTAS.map((item) => (
          <Accordion
            key={item.pregunta}
            elevation={0}
            disableGutters
            sx={{
              border: '1px solid var(--color-borde)',
              borderRadius: 'var(--radio-md) !important',
              backgroundColor: 'var(--color-superficie)',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary expandIcon={<IconoAcordeon />}>
              <Typography sx={{ fontWeight: 600 }}>{item.pregunta}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
                {item.respuesta}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Box>
  )
}
