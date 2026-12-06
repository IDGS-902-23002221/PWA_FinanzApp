import { Box, Button, Chip, Typography } from '@mui/material'
import { aparienciaCategoria } from '../utils/aparienciaCategoria.js'

export default function EncabezadoDetalleCartera({ cartera, onNuevaTransaccion }) {
  const apariencia = aparienciaCategoria(cartera.categoria)
  const Icono = apariencia.Icono

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          backgroundColor: apariencia.fondo,
          color: apariencia.icono,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icono sx={{ fontSize: 22 }} />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant="h1">{cartera.nombre}</Typography>

        <Chip
          label={cartera.categoria}
          size="small"
          sx={{
            alignSelf: 'flex-start',
            backgroundColor: 'var(--color-superficie-suave)',
            color: 'var(--color-texto-secundario)',
            fontWeight: 700,
          }}
        />

        {cartera.administrador && (
          <Typography
            sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}
          >
            Administrada por {cartera.administrador}
          </Typography>
        )}
      </Box>

      <Button
        variant="contained"
        onClick={onNuevaTransaccion}
        disabled={cartera.estatus !== 'Activa'}
        sx={{
          ml: { xs: 0, sm: 'auto' },
          width: { xs: '100%', sm: 'auto' },
        }}
      >
        Registrar transacción
      </Button>
    </Box>
  )
}
