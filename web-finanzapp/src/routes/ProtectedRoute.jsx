import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

//Falta corroborar el cambio de pantalla para cambiar la contraseña
//Checar archivo repo FinanzApp: web-finanzapp/src/routes/ProtectedRoute.jsx
export default function ProtectedRoute() {
  const { usuario } = useAuth()
  return usuario ? <Outlet /> : <Navigate to="/login" replace />
}
