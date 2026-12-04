import { Box, Chip, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { IconoCartera } from '../../../components/ui/Iconos.jsx'
import { formatearMonto } from '../../../utils/formato.js'
import { BLANCO, MOVIMIENTOS, PETROLEO } from '../constantes/constantes.js'

export default function SimulacionCartera() {
  return (
    <Tarjeta
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: 380,
        p: { xs: 2.5, sm: 3 },
        backgroundColor: BLANCO,
        color: PETROLEO,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radio-md)',
            backgroundColor: 'var(--paleta-fondo)',
            color: PETROLEO,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <IconoCartera sx={{ fontSize: 22 }} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700 }}>Viaje a la playa</Typography>
          <Chip
            label="Viaje"
            size="small"
            sx={{
              mt: 0.5,
              height: 22,
              backgroundColor: 'var(--paleta-fondo)',
              color: PETROLEO,
              fontWeight: 700,
            }}
          />
        </Box>
      </Stack>

      <Box
        sx={{
          mt: 2.5,
          p: 2,
          borderRadius: 'var(--radio-md)',
          backgroundColor: 'var(--paleta-fondo)',
        }}
      >
        <Typography variant="body2" sx={{ color: 'var(--color-texto-secundario)' }}>
          Disponible
        </Typography>
        <Typography sx={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
          {formatearMonto(4250)}
        </Typography>
      </Box>

      <Stack divider={<Box sx={{ borderTop: '1px solid var(--color-borde)' }} />} sx={{ mt: 2 }}>
        {MOVIMIENTOS.map((movimiento) => (
          <Box
            key={movimiento.nombre}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              py: 1.25,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }} noWrap>
                {movimiento.nombre}
              </Typography>
              <Typography variant="caption" sx={{ color: 'var(--color-texto-terciario)' }}>
                {movimiento.fecha}
              </Typography>
            </Box>
            <Typography
              sx={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color:
                  movimiento.tipo === 'INGRESO'
                    ? 'var(--paleta-petroleo)'
                    : 'var(--paleta-terracota)',
              }}
            >
              {movimiento.tipo === 'INGRESO' ? '+' : '−'}
              {formatearMonto(Math.abs(movimiento.monto))}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Tarjeta>
  )
}
