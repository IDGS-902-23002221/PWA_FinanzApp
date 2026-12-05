import { clienteHttp } from '../../../services/clienteHttp.js'
import { descargarBlob } from '../../../utils/descargas.js'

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
