import { Box, Stack, Typography } from '@mui/material'
import { formatearFecha } from '../../../utils/formato.js'

export default function BitacoraIngresos({ ingresos }) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        Bitácora de ingresos
      </Typography>

      {ingresos.length === 0 && (
        <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
          Todavía no se ha unido nadie.
        </Typography>
      )}

      {ingresos.length > 0 && (
        <Stack spacing={1}>
          {ingresos.map((persona) => (
            <Box
              key={persona.idUsuario}
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Typography>{persona.nombre}</Typography>
              <Typography sx={{ color: 'var(--color-texto-terciario)' }}>
                {formatearFecha(persona.fechaUnion)}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  )
}
