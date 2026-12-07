import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import AuthHeader from '../components/AuthHeader.jsx'
import FormularioCambioContrasenia from '../components/FormularioCambioContrasenia.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constants.js'


export default function CambioContrasenia() {
  const { usuario, cerrarSesion, finalizarCambioContrasenia } = useAuth()
    const navegar = useNavigate()

    function alCambiar() {
        finalizarCambioContrasenia()
        navegar(PANEL_POR_ROL[usuario?.rol] ?? '/', { replace: true })
    }

    async function salir() {
        await cerrarSesion()
        navegar('/login', { replace: true })
    }

  return (
    <AuthLayout volverA="/login" textoVolver="Volver al inicio de sesión">
      
      <AuthHeader
          titulo="Cambia tu contraseña"
          descripcion="Entraste con una contraseña temporal. Define una nueva para continuar."
      />

      <FormularioCambioContrasenia alCambiar={alCambiar} />

      <BotonAccion
          variant="text"
          onClick={salir}
          sx={{ mt: 2, display: 'block', mx: 'auto', textTransform: 'none' }}
      >
          Cerrar sesión
      </BotonAccion>
    </AuthLayout>
  )
}
