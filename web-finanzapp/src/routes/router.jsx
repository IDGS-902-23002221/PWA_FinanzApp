import { createBrowserRouter, Navigate } from 'react-router-dom'
import ProtectedRoute from '../routes/ProtectedRoute.jsx'
import RoleRoute from '../routes/RoleRoute.jsx'
import PanelLayout from '../layouts/PanelLayout.jsx'
import Landing from '../features/landing/pages/Landing.jsx'
import Login from '../features/auth/pages/Login.jsx'
import Registro from '../features/auth/pages/Registro.jsx'
import RecuperarContrasenia from '../features/auth/pages/RecuperarContrasenia.jsx'
import ReactivarCuenta from '../features/auth/pages/ReactivarCuenta.jsx'
import RestablecerContrasenia from '../features/auth/pages/RestablecerContrasenia.jsx'
import CambioContrasenia from '../features/auth/pages/CambioContrasenia.jsx'
import Reportes from '../features/reportes/pages/Reportes.jsx'
import ListaCarteras from '../features/carteras/pages/ListaCarteras.jsx'
import DetalleCartera from '../features/carteras/pages/DetalleCartera.jsx'
import ResumenCartera from '../features/carteras/pages/ResumenCartera.jsx'
import TransaccionesCartera from '../features/transacciones/pages/TransaccionesCartera.jsx'
import ColaboradoresCartera from '../features/colaboradores/pages/ColaboradoresCartera.jsx'
import InvitacionCartera from '../features/invitaciones/pages/InvitacionCartera.jsx'
import PagosCartera from '../features/pagos-recurrentes/pages/PagosCartera.jsx'
import CierreBalance from '../features/balance/pages/CierreBalance.jsx'
import Asistente from '../features/asistente/pages/Asistente.jsx'
import Ajustes from '../features/ajustes/pages/Ajustes.jsx'
import InicioAdmin from '../features/admin/pages/InicioAdmin.jsx'
import MonitoreoAdmin from '../features/admin/pages/MonitoreoAdmin.jsx'
import BuzonComentarios from '../features/comentarios/pages/BuzonComentarios.jsx'
import { ROLES } from '../utils/constants.js'
import MisTickets from '../features/soporte/pages/MisTickets.jsx'
import Tickets from '../features/admin/pages/Tickets.jsx'
import Trabajadores from '../features/trabajadores/pages/Trabajadores.jsx'

export const router = createBrowserRouter([
  { path: '/', element: <Landing /> },
  { path: '/login', element: <Login /> },
  { path: '/registro', element: <Registro /> },
  { path: '/recuperar', element: <RecuperarContrasenia /> },
  { path: '/reactivar', element: <ReactivarCuenta /> },
  { path: '/restablecer', element: <RestablecerContrasenia /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/cambiar-contrasenia',
        element: <CambioContrasenia />,
      },
      {
        element: <PanelLayout />,
        children: [{ path: '/ajustes', element: <Ajustes /> }, { path: '/asistente', element: <Asistente /> }],
      },
      {
        element: <RoleRoute roles={[ROLES.CLIENTE]} />,
        children: [
          {
            element: <PanelLayout />,
            children: [
              { path: '/carteras', element: <ListaCarteras /> },
              {
                path: '/carteras/:id',
                element: <DetalleCartera />,
                children: [
                  { index: true, element: <Navigate to="resumen" replace /> },
                  { path: 'resumen', element: <ResumenCartera /> },
                  { path: 'transacciones', element: <TransaccionesCartera /> },
                  { path: 'contribuyentes', element: <ColaboradoresCartera /> },
                  { path: 'invitacion', element: <InvitacionCartera /> },
                  { path: 'pagos', element: <PagosCartera /> },
                  { path: 'cierre', element: <CierreBalance /> },
                ],
              },
              { path: '/reportes', element: <Reportes /> },
              { path: '/soporte', element: <MisTickets /> },
            ],
          },
        ],
      },
      {
        element: <RoleRoute roles={[ROLES.ADMIN]} />,
        children: [
          {
            element: <PanelLayout />,
            children: [
              { path: '/admin', element: <InicioAdmin /> },
              { path: '/admin/trabajadores', element: <Trabajadores /> },
              { path: '/admin/monitoreo', element: <MonitoreoAdmin /> },
              { path: '/admin/comentarios', element: <BuzonComentarios /> },
            ],
          },
        ],
      },
      {
        element: <RoleRoute roles={[ROLES.ADMIN, ROLES.TRABAJADOR]} />,
        children: [
          {
            element: <PanelLayout />,
            children: [{ path: '/admin/tickets', element: <Tickets /> }],
          },
        ],
      },
    ],
  },
])
