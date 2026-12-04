import { Box, Stack, Typography } from '@mui/material'
import { formatearMonto } from '../../../utils/formato.js'
import { MOVIMIENTOS, PETROLEO } from '../constantes/constantes.js'

export default function MockTelefono() {
  return (
    <Box
      sx={{
        mt: 3,
        mx: 'auto',
        width: 176,
        borderRadius: '24px',
        border: `6px solid ${PETROLEO}`,
        backgroundColor: 'var(--color-superficie)',
        p: 1.5,
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 5,
          borderRadius: 'var(--radio-pill)',
          backgroundColor: 'var(--color-borde)',
          mx: 'auto',
          mb: 1.5,
        }}
      />
      <Box
        sx={{
          p: 1.25,
          borderRadius: 'var(--radio-md)',
          backgroundColor: 'var(--color-superficie-suave)',
        }}
      >
        <Typography variant="caption" sx={{ color: 'var(--color-texto-secundario)' }}>
          Disponible
        </Typography>
        <Typography sx={{ fontWeight: 800 }}>{formatearMonto(4250)}</Typography>
      </Box>
      <Stack spacing={1} sx={{ mt: 1.5 }}>
        {MOVIMIENTOS.map((movimiento) => (
          <Box
            key={movimiento.nombre}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>
              {movimiento.nombre}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color:
                  movimiento.tipo === 'INGRESO'
                    ? 'var(--color-exito)'
                    : 'var(--color-error)',
              }}
            >
              {movimiento.tipo === 'INGRESO' ? '+' : '−'}
              {formatearMonto(Math.abs(movimiento.monto))}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  )
}
