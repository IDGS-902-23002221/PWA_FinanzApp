export const ROLES = {
  CLIENTE: 'cliente',
  TRABAJADOR: 'trabajador',
  ADMIN: 'admin',
}

// Pantalla de inicio de cada rol.
export const PANEL_POR_ROL = {
  [ROLES.CLIENTE]: '/carteras',
  [ROLES.TRABAJADOR]: '/admin/tickets',
  [ROLES.ADMIN]: '/admin/tickets',
}