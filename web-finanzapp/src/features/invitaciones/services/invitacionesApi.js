import { clienteHttp } from '../../../services/clienteHttp.js'

export async function obtenerInvitacion(idCartera) {
  const { data } = await clienteHttp.get(`/carteras/${idCartera}/invitaciones`)
  return data
}

export async function generarInvitacion(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/invitaciones`, {})
  return data
}
