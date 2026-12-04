import { Box, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import LogoMarca from '../../../components/atoms/LogoMarca.jsx'
import { IconoCheck } from './IconosAuth.jsx'

const CARACTERISTICAS = [
  'Carteras ilimitadas para hogar, viajes y eventos',
  'Invitaciones con código QR y clave única',
  'Estadísticas de gasto por categoría y por mes',
  'Cierre de cartera con balance y liquidación sugerida',
]

export default function PanelMarcaAuth() {
  return (
    <Box
      component="aside"
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        width: '48%',
        p: 6,
        background: 'var(--gradiente-marca)',
        color: 'var(--paleta-blanco)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        component="svg"
        aria-hidden="true"
        viewBox="0 0 400 400"
        sx={{
          position: 'absolute',
          top: -140,
          right: -170,
          width: 440,
          height: 440,
          opacity: 0.35,
          pointerEvents: 'none',
        }}
      >
        <circle cx="200" cy="200" r="150" fill="none" stroke="var(--color-acento)" />
        <circle cx="200" cy="200" r="190" fill="none" stroke="var(--color-acento)" />
      </Box>

      <Stack
        component={RouterLink}
        to="/"
        sx={{
          alignItems: 'flex-start',
          color: 'inherit',
          textDecoration: 'none',
          width: 'fit-content',
        }}
      >
        <LogoMarca variante="blanco" alto={30} conTexto />
      </Stack>

      <Box sx={{ my: 'auto' }}>
        <Typography
          component="p"
          sx={{
            maxWidth: 430,
            fontSize: '1.875rem',
            fontWeight: 800,
            lineHeight: 1.5,
            letterSpacing: '-0.02em',
          }}
        >
          Las cuentas claras también se ven bien
        </Typography>

        <Stack component="ul" spacing={2} sx={{ listStyle: 'none', p: 0, mt: 3 }}>
          {CARACTERISTICAS.map((texto) => (
            <Stack
              component="li"
              key={texto}
              direction="row"
              spacing={1.5}
              sx={{ alignItems: 'center' }}
            >
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  flexShrink: 0,
                  borderRadius: '50%',
                  backgroundColor: 'var(--paleta-blanco)',
                  color: 'var(--paleta-petroleo)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconoCheck sx={{ fontSize: 13 }} />
              </Box>
              <Typography sx={{ fontSize: '0.875rem', color: 'var(--paleta-blanco)' }}>
                {texto}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      <Typography sx={{ fontSize: '0.75rem', color: 'var(--paleta-blanco)' }}>
        Proyecto integrador · Universidad Tecnológica de León · IDGS1002
      </Typography>
    </Box>
  )
}
