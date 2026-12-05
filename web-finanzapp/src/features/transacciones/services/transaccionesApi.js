// Llamadas a la API del módulo de transacciones (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'

export async function listarTransacciones(
  idCartera,
  { pagina = 1, porPagina = 20, periodoId } = {},
) {
  const query = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })
  if (periodoId) query.append('periodoId', String(periodoId))
  const { data } = await clienteHttp.get(
    `/carteras/${idCartera}/transacciones?${query}`,
  )
  return data // { items, paginacion, totales }
}
