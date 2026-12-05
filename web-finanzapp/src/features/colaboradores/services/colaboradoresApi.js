import { clienteHttp } from '../../../services/clienteHttp.js'

export async function eliminarColaborador(idCartera, idUsuario) {
  const { data } = await clienteHttp.delete(
    `/carteras/${idCartera}/miembros/${idUsuario}`,
  )
  return data
}

export async function salirCartera(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/salir`, {})
  return data
}
