import { Box, ThemeProvider } from '@mui/material'
import { Navigate } from 'react-router-dom'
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
import { useLanding } from '../hooks/useLanding.js'

function Landing() {
  const { temaClaro, rutaPanel } = useLanding()
  if (rutaPanel) {
    return <Navigate to={rutaPanel} replace />
  }

  return (
    <ThemeProvider theme={temaClaro}>
      <LandingHeader />

      <Box
        component="main"
        className="tema-claro"
        sx={{
          backgroundColor: 'var(--color-fondo)',
          color: 'var(--color-texto)',
        }}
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