import { clienteHttp } from '../../../services/clienteHttp.js'
export async function finalizarCartera(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/finalizar`, {})
  return data
}
