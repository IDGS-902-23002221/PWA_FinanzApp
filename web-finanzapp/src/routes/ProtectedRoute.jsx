import { Navigate, Outlet, useLocation  } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function ProtectedRoute() {
  const { usuario, debeCambiarContrasenia } = useAuth()
  const { pathname } = useLocation()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if ( debeCambiarContrasenia && pathname !== '/cambiar-contrasenia' ) {
    return <Navigate to="/cambiar-contrasenia" replace />
  }

  return <Outlet />
}
