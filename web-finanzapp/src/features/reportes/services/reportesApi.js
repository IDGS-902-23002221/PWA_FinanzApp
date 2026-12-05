import { clienteHttp } from "../../../services/clienteHttp.js";
import { descargarBlob } from "../../../utils/descargas.js";

function construirQuery(filtros ={}){
    const params = new URLSearchParams()

     // Solo agrega los filtros que vienen con valor.
  if (filtros.carteraId) params.append('carteraId', filtros.carteraId)
  if (filtros.tipo) params.append('tipo', filtros.tipo)
  if (filtros.periodoId) params.append('periodoId', filtros.periodoId)
  if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio)
  if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin)

  return params.toString()
}

export async function obtenerVistaPreviaReporte(filtros ={}){
    const query = construirQuery(filtros)
    const ruta = `/reportes${query ? `?${query}` : ''}`

    const {data} = await clienteHttp.get(ruta)
    return data
} 

export async function descargarReporte(filtros = {}, formato = 'CSV') {
    const query = construirQuery(filtros)
    const parametros = `${query ? `${query}&` : ''}formato=${encodeURIComponent(formato)}`

    const { blob, nombre } = await clienteHttp.archivo(
        `/reportes/exportar?${parametros}`,
    )

    descargarBlob(blob, nombre || `reporte.${formato.toLowerCase()}`)
}