import { useState } from 'react'
import { Box, Button, Divider, Drawer, IconButton, Link, Stack } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import Logo from '../../../components/ui/Logo.jsx'
import { IconoCerrar, IconoMenu } from '../../../components/ui/Iconos.jsx'
import {BLANCO, BORDE_SOBRE_OSCURO, ENLACES_NAV,FONDO_HOVER_OSCURO, PETROLEO,contenedor,} from '../constantes/constantes.js'

export default function LandingHeader() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const cerrarMenu = () => setMenuAbierto(false)

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backgroundColor: PETROLEO,
          color: BLANCO,
          borderBottom: `1px solid ${BORDE_SOBRE_OSCURO}`,
        }}
      >
        <Box sx={{ ...contenedor, py: 1.5 }}>
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
          >
            <Box
              component={RouterLink}
              to="/"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              sx={{ display: 'flex', color: 'inherit', textDecoration: 'none' }}
            >
              <Logo variante="blanco" alto={32} conTexto />
            </Box>

            <Stack
              direction="row"
              spacing={3}
              sx={{ display: { xs: 'none', md: 'flex' } }}
            >
              {ENLACES_NAV.map((enlace) => (
                <Link
                  key={enlace.href}
                  href={enlace.href}
                  underline="none"
                  sx={{ color: 'inherit', fontWeight: 600 }}
                >
                  {enlace.texto}
                </Link>
              ))}
            </Stack>

            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Link
                component={RouterLink}
                to="/login"
                underline="none"
                sx={{
                  display: { xs: 'none', sm: 'inline' },
                  color: 'inherit',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                Iniciar sesión
              </Link>
              <Button
                component={RouterLink}
                to="/registro"
                sx={{
                  backgroundColor: BLANCO,
                  color: PETROLEO,
                  '&:hover': { backgroundColor: 'var(--color-acento)' },
                }}
              >
                Registrarme
              </Button>
              <IconButton
                aria-label="Abrir menú"
                onClick={() => setMenuAbierto(true)}
                sx={{ display: { xs: 'inline-flex', md: 'none' }, color: BLANCO }}
              >
                <IconoMenu />
              </IconButton>
            </Stack>
          </Stack>
        </Box>
      </Box>

      <Drawer
        anchor="right"
        open={menuAbierto}
        onClose={cerrarMenu}
        slotProps={{
          paper: {
            sx: {
              width: 288,
              maxWidth: '85vw',
              p: 2,
              backgroundColor: PETROLEO,
              color: BLANCO,
            },
          },
        }}
      >
        <Stack spacing={2} sx={{ height: '100%' }}>
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Logo variante="blanco" alto={28} conTexto />
            <IconButton
              aria-label="Cerrar menú"
              onClick={cerrarMenu}
              sx={{ color: BLANCO }}
            >
              <IconoCerrar />
            </IconButton>
          </Stack>

          <Divider sx={{ borderColor: BORDE_SOBRE_OSCURO }} />

          <Stack component="nav" spacing={0.5}>
            {ENLACES_NAV.map((enlace) => (
              <Link
                key={enlace.href}
                href={enlace.href}
                underline="none"
                onClick={cerrarMenu}
                sx={{
                  px: 1.5,
                  py: 1.25,
                  borderRadius: 'var(--radio-md)',
                  color: BLANCO,
                  fontWeight: 600,
                  '&:hover': { backgroundColor: FONDO_HOVER_OSCURO },
                }}
              >
                {enlace.texto}
              </Link>
            ))}
          </Stack>

          <Divider sx={{ borderColor: BORDE_SOBRE_OSCURO }} />

          <Stack spacing={1.5} sx={{ mt: 'auto' }}>
            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              onClick={cerrarMenu}
              sx={{
                color: BLANCO,
                borderColor: BORDE_SOBRE_OSCURO,
                '&:hover': { borderColor: BLANCO },
              }}
            >
              Iniciar sesión
            </Button>
            <Button
              component={RouterLink}
              to="/registro"
              onClick={cerrarMenu}
              sx={{ backgroundColor: BLANCO, color: PETROLEO }}
            >
              Crear cuenta gratis
            </Button>
          </Stack>
        </Stack>
      </Drawer>
    </>
  )
}
