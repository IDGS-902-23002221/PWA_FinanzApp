// Archivo completo: web-finanzapp/src/routes/router.jsx
// Agregar imports de rutas aquí por feature, consultar arriva el archivo completo
import { createBrowserRouter } from 'react-router-dom'
import ProtectedRoute from '../routes/ProtectedRoute.jsx'
import RoleRoute from '../routes/RoleRoute.jsx'
import Landing from '../features/landing/pages/Landing.jsx'
import Login from '../features/auth/pages/Login.jsx'
import Registro from '../features/auth/pages/Registro.jsx'
import RecuperarContrasenia from '../features/auth/pages/RecuperarContrasenia.jsx'
import ReactivarCuenta from '../features/auth/pages/ReactivarCuenta.jsx'
import CambioContrasenia from '../features/auth/pages/CambioContrasenia.jsx'
import Carteras from '../features/carteras/pages/Lista.jsx'
import { ROLES } from '../utils/constants.js'

export const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/login', element: <Login /> },
  { path: '/registro', element: <Registro /> },
  { path: '/recuperar', element: <RecuperarContrasenia /> },
  { path: '/reactivar', element: <ReactivarCuenta /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/cambiar-contrasenia',
        element: <CambioContrasenia />,
      },
      {
        element: <RoleRoute roles={[ROLES.CLIENTE]} />,
        children: [{ path: '/carteras', element: <Carteras /> }],
      },
    ],
  },
])