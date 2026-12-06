import { clienteHttp } from '../../../services/clienteHttp.js'
import { descargarBlob } from '../../../utils/descargas.js'
// Arma la query del listado de tickets.
function queryTickets(filtros = {}) {
    const params = new URLSearchParams()
    params.append('pagina', String(filtros.pagina ?? 1))
    params.append('porPagina', String(filtros.porPagina ?? 20))
    if (filtros.estado) params.append('estado', filtros.estado)
    if (filtros.categoria) params.append('categoria', filtros.categoria)
    if (filtros.prioridad) params.append('prioridad', filtros.prioridad)
    if (filtros.responsable !== undefined && filtros.responsable !== '') params.append('responsable', String(filtros.responsable))
    if (filtros.desde) params.append('desde', filtros.desde)
    if (filtros.hasta) params.append('hasta', filtros.hasta)
    return params.toString()
}

// Lista tickets para staff con filtros y paginacion.
export async function listarTickets({ estado, categoria, prioridad, responsable, desde, hasta, pagina = 1, porPagina = 20 } = {}) {
    const query = queryTickets({ estado, categoria, prioridad, responsable, desde, hasta, pagina, porPagina })
    const { data } = await clienteHttp.get(`/soporte/tickets?${query}`)
    return data
}

// Lista trabajadores activos para asignar.
export async function listarTrabajadores({ pagina = 1, porPagina = 100 } = {}) {
    const params = new URLSearchParams({ pagina: String(pagina), porPagina: String(porPagina) })
    const { data, paginacion } = await clienteHttp.get(`/admin/trabajadores?${params.toString()}`)
    return { trabajadores: data?.trabajadores ?? [], paginacion }
}

// Cambia categoria o prioridad de un ticket.
export async function catalogarTicket(idTicket, { categoria, prioridad } = {}) {
    const cuerpo = {}
    if (categoria) cuerpo.categoria = categoria
    if (prioridad) cuerpo.prioridad = prioridad
    const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/catalogar`, cuerpo)
    return data.ticket
}

// Asigna el ticket; un trabajador se lo toma a si mismo.
export async function asignarTicket(idTicket, { trabajadorId, idAsignacionActual } = {}) {
    const cuerpo = { idAsignacionActual }
    if (trabajadorId) cuerpo.trabajadorId = trabajadorId
    const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/asignar`, cuerpo)
    return data
}

// Responde como staff.
export async function responderTicket(idTicket, mensaje) {
    const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/respuestas`, { mensaje: mensaje.trim() })
    return data.respuesta
}

// Cierra el ticket.
export async function cerrarTicket(idTicket, observaciones = '') {
    const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/cerrar`, { observaciones: observaciones.trim() })
    return data.ticket
}

export async function obtenerMetricas() {
  const { data } = await clienteHttp.get('/admin/metricas')
  return data
}

export async function obtenerRegistros(limite = 200) {
  const { data } = await clienteHttp.get(`/monitoreo/registros?limite=${limite}`)
  return data
}

export async function descargarRegistrosCsv() {
  const blob = await clienteHttp.blob('/monitoreo/registros.csv')
  descargarBlob(blob, 'registros-monitoreo.csv')
}

