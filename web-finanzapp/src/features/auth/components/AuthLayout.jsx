import { Box, Link } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import PanelMarcaAuth from './PanelMarcaAuth.jsx'
import { IconoFlechaIzquierda } from './IconosAuth.jsx'

export default function AuthLayout({
  children,
  volverA = '/',
  textoVolver = 'Volver al inicio',
}) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <PanelMarcaAuth />
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 3, md: 5 },
          py: 5,
          backgroundColor: 'var(--color-fondo)',
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 440 }}>
          <Link
            component={RouterLink}
            to={volverA}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              mb: 1,
              fontSize: '0.875rem',
              fontWeight: 500,
              color: 'var(--color-texto-terciario)',
            }}
          >
            <IconoFlechaIzquierda sx={{ fontSize: 16 }} />
            {textoVolver}
          </Link>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
