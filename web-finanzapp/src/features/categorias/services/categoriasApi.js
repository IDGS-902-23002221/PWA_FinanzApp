import { clienteHttp } from '../../../services/clienteHttp.js'

export async function listarCategorias(idCartera, tipo) {
  const ruta = `/carteras/${idCartera}/categorias`
  const filtroTipo = tipo ? `?tipo=${encodeURIComponent(tipo)}` : ''
  const respuesta = await clienteHttp.get(ruta + filtroTipo)

  return respuesta.data
}

export async function crearCategoria(idCartera, categoria) {
  const ruta = `/carteras/${idCartera}/categorias`
  const datos = {
    nombre: categoria.nombre.trim(),
    tipo: categoria.tipo,
  }

  const respuesta = await clienteHttp.post(ruta, datos)

  return respuesta.data
}
