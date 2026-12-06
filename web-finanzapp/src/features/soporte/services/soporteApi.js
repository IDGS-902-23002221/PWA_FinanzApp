import { clienteHttp } from '../../../services/clienteHttp.js'

// categorias backend
const CATEGORIAS = ['GENERAL', 'CUENTA', 'CARTERA', 'PAGOS', 'ERROR', 'OTRO']

// Arma la query string del listado
function queryTickets({ estado, busqueda, pagina, porPagina }) {
  const params = new URLSearchParams()

  if (estado) params.append('estado', estado)
  if (busqueda) params.append('busqueda', busqueda)
  if (pagina) params.append('pagina', String(pagina))
  if (porPagina) params.append('porPagina', String(porPagina))

  const query = params.toString()
  return query ? `?${query}` : ''
}

// crea un ticket del cliente
export async function crearTicket({ asunto, descripcion, categoria }) {
  const { data } = await clienteHttp.post('/soporte/tickets', {
    asunto,
    descripcion,
    categoria: CATEGORIAS.includes(categoria) ? categoria : 'GENERAL',
  })

  return data.ticket
}

// lista los tickets del usuario con paginacion
export async function listarTickets({
  estado,
  busqueda,
  pagina = 1,
  porPagina = 10,
} = {}) {
  const { data } = await clienteHttp.get(
    `/soporte/tickets${queryTickets({ estado, busqueda, pagina, porPagina })}`,
  )

  return data
}

// edita un ticket mientras siga abierto 
export async function actualizarTicket(idTicket, { asunto, descripcion, categoria }) {
  const { data } = await clienteHttp.put(`/soporte/tickets/${idTicket}`, {
    asunto,
    descripcion,
    categoria,
  })

  return data.ticket
}

// baja logica el backend lo marca como eliminado
export async function eliminarTicket(idTicket) {
  await clienteHttp.delete(`/soporte/tickets/${idTicket}`)
}

// agrega una respuesta del cliente
export async function responderTicket(idTicket, mensaje) {
  const { data } = await clienteHttp.post(
    `/soporte/tickets/${idTicket}/respuestas`,
    { mensaje: mensaje.trim() },
  )

  return data.respuesta
}