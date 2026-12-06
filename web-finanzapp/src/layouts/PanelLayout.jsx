import { useContext, useState } from 'react'
import { AppBar, Box, Drawer, IconButton, Toolbar, useMediaQuery, useTheme } from '@mui/material'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { ThemeContext } from '../context/ThemeContext.js'
import LogoMarca from '../components/atoms/LogoMarca.jsx'
import { IconoMenu } from '../components/atoms/IconosPanel.jsx'
import BarraLateral from '../components/organisms/BarraLateral.jsx'
import BurbujaAsistente from '../features/asistente/components/BurbujaAsistente.jsx'
import { ENLACES_PANEL } from './enlacesPanel.js'

export default function PanelLayout() {
  const { usuario, cerrarSesion } = useAuth()
  const { tema } = useContext(ThemeContext)
  const temaMui = useTheme()
  const esMovil = useMediaQuery(temaMui.breakpoints.down('md'))
  const [menuAbierto, setMenuAbierto] = useState(false)
  const navegar = useNavigate()
  const enlaces = ENLACES_PANEL[usuario?.rol] ?? []

  async function salir() {
    await cerrarSesion()
    navegar('/login', { replace: true })
  }

  const sidebar = (
    <BarraLateral
      enlaces={enlaces}
      usuario={usuario}
      tema={tema}
      enDrawer={esMovil}
      onNavegar={() => setMenuAbierto(false)}
      onCerrarSesion={salir}
    />
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-fondo)' }}>
      {esMovil ? (
        <>
          <AppBar
            position="fixed"
            elevation={0}
            sx={{
              backgroundColor: 'var(--color-superficie)',
              color: 'var(--color-texto)',
              borderBottom: '1px solid var(--color-borde)',
            }}
          >
            <Toolbar sx={{ gap: 1.5, minHeight: '60px !important' }}>
              <IconButton
                edge="start"
                aria-label="Abrir menú"
                onClick={() => setMenuAbierto(true)}
              >
                <IconoMenu />
              </IconButton>
              <LogoMarca
                variante={tema === 'oscuro' ? 'blanco' : 'color'}
                alto={26}
                conTexto
              />
            </Toolbar>
          </AppBar>
          <Drawer
            open={menuAbierto}
            onClose={() => setMenuAbierto(false)}
            slotProps={{ paper: { sx: { width: 272 } } }}
          >
            {sidebar}
          </Drawer>
        </>
      ) : (
        sidebar
      )}

      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          height: esMovil ? 'auto' : '100vh',
          overflowY: esMovil ? 'visible' : 'auto',
          backgroundColor: 'var(--color-fondo)',
          pt: esMovil ? '60px' : 0,
        }}
      >
        <Box sx={{ mx: 'auto', maxWidth: 1280, p: { xs: 2, md: 4 } }}>
          <Outlet />
        </Box>
      </Box>
      <BurbujaAsistente />
    </Box>
  )
}