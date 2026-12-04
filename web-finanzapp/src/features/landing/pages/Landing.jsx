import { useEffect, useState } from 'react'
import { Box, ThemeProvider } from '@mui/material'
import { Navigate, useLocation } from 'react-router-dom'
import LandingHeader from '../components/LandingHeader.jsx'
import SeccionHero from '../components/SeccionHero.jsx'
import SeccionBeneficios from '../components/SeccionBeneficios.jsx'
import SeccionProducto from '../components/SeccionProducto.jsx'
import SeccionDatos from '../components/SeccionDatos.jsx'
import SeccionPasos from '../components/SeccionPasos.jsx'
import SeccionDemostracion from '../components/SeccionDemostracion.jsx'
import SeccionEjemplos from '../components/SeccionEjemplos.jsx'
import SeccionPreguntas from '../components/SeccionPreguntas.jsx'
import SeccionContacto from '../components/SeccionContacto.jsx'
import SeccionCierre from '../components/SeccionCierre.jsx'
import FooterLanding from '../components/FooterLanding.jsx'
import { crearTemaClaro } from '../../../styles/temaMui.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constants.js'

function Landing() {
  const { usuario } = useAuth()
  const { hash } = useLocation()
  const [temaClaro] = useState(() => crearTemaClaro())

  useEffect(() => {
    const id = hash.slice(1)
    if (!id) return
    document.getElementById(id)?.scrollIntoView({
      behavior: 'auto',
      block: 'start',
    })
  }, [hash])
  if (usuario) {
    return <Navigate to={PANEL_POR_ROL[usuario.rol] ?? '/'} replace />
  }

  return (
    <ThemeProvider theme={temaClaro}>
      <LandingHeader />

      <Box
        component="main"
        className="tema-claro"
        sx={{ backgroundColor: 'var(--color-fondo)', color: 'var(--color-texto)', }}
      >
        <SeccionHero />
        <SeccionBeneficios />
        <SeccionProducto />
        <SeccionDatos />
        <SeccionPasos />
        <SeccionDemostracion />
        <SeccionEjemplos />
        <SeccionPreguntas />
        <SeccionContacto />
        <SeccionCierre />
      </Box>

      <FooterLanding />
    </ThemeProvider>
  )
}
export default Landing