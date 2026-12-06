import { PANEL_POR_ROL, ROLES } from '../utils/constants.js'

const ENLACE_AJUSTES = {
  ruta: '/ajustes',
  texto: 'Ajustes',
  grupo: 'Cuenta',
  exacto: true,
}

export const ENLACES_PANEL = {
  [ROLES.CLIENTE]: [
    {
      ruta: PANEL_POR_ROL[ROLES.CLIENTE],
      texto: 'Carteras',
      grupo: 'Principal',
      exacto: true,
    },
    { ruta: '/reportes', texto: 'Reportes', grupo: 'Principal' },
    { ruta: '/soporte', texto: 'Soporte', grupo: 'Principal' },
    ENLACE_AJUSTES,
  ],
  [ROLES.ADMIN]: [
    {
      ruta: PANEL_POR_ROL[ROLES.ADMIN],
      texto: 'Inicio',
      grupo: 'Principal',
      exacto: true,
    },
    {
      ruta: '/admin/comentarios',
      texto: 'Buzón',
      grupo: 'Principal',
    },
    {
      ruta: '/admin/tickets',
      texto: 'Tickets',
      grupo: 'Principal',
    },
    ENLACE_AJUSTES,
  ],
  [ROLES.TRABAJADOR]: [
    {
      ruta: PANEL_POR_ROL[ROLES.TRABAJADOR],
      texto: 'Tickets',
      grupo: 'Principal',
      exacto: true,
    },
    ENLACE_AJUSTES,
  ],
}
