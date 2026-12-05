import { Box, Button, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'

export default function PanelCerrarCartera({ onCerrar }) {
  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Stack spacing={2}>
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Cerrar cartera
          </Typography>
          <Typography sx={{ mt: 0.5, color: 'var(--color-texto-secundario)' }}>
            Al cerrar la cartera se calcula el balance total, por categoría y por
            participante. Después queda en solo lectura.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="error"
          onClick={onCerrar}
          sx={{ alignSelf: 'flex-start' }}
        >
          Cerrar cartera
        </Button>
      </Stack>
    </Tarjeta>
  )
}
