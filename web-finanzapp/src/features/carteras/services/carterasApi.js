import { clienteHttp } from '../../../services/clienteHttp.js'

export function listarCarteras() {
  return clienteHttp.get('/carteras')
}

// trae carteras filtradas por estado, devuelve solo el arreglo
export async function filtrarCarteras(filtros = {}){
  const params = new URLSearchParams()

  if(filtros.estado){
    params.append('estado', filtros.estado)
  }

  const query = params.toString()

  const ruta = `/carteras${query ? `?${query}` : ''}`

  const {data} = await clienteHttp.get(ruta)

  return data 
  }
  
  export async function listarPeriodos(idCartera){
    const { data } = await clienteHttp.get(`/carteras/${idCartera}/periodos`)

    return data
  }
