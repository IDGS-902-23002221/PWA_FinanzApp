import { PANEL_POR_ROL, ROLES } from '../utils/constants.js'

export const ENLACES_PANEL = {
  [ROLES.CLIENTE]: [
    { ruta: PANEL_POR_ROL[ROLES.CLIENTE], texto: 'Carteras', grupo: 'Principal', exacto: true },
    {ruta: '/reportes', texto: 'Reportes', grupo: 'Principal'},
  ],
  [ROLES.ADMIN]: [
    { ruta: PANEL_POR_ROL[ROLES.ADMIN], texto: 'Inicio', grupo: 'Principal', exacto: true },
  ],
  [ROLES.TRABAJADOR]: [
    { ruta: PANEL_POR_ROL[ROLES.TRABAJADOR], texto: 'Tickets', grupo: 'Principal', exacto: true },
  ],
}