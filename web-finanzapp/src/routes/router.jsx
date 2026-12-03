// Archivo completo: web-finanzapp/src/routes/router.jsx
// Agregar imports de rutas aquí por feature, consultar arriva el archivo completo
import { createBrowserRouter } from 'react-router-dom'
import ProtectedRoute from '../routes/ProtectedRoute.jsx'
import RoleRoute from '../routes/RoleRoute.jsx'
import Landing from '../features/landing/pages/Landing.jsx'
import Login from '../features/auth/pages/Login.jsx'
import Carteras from '../features/carteras/pages/Lista.jsx'
import { ROLES } from '../utils/constants.js'

export const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/login', element: <Login /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <RoleRoute roles={[ROLES.CLIENTE]} />,
        children: [{ path: '/carteras', element: <Carteras /> }],
      },
    ],
  },
])