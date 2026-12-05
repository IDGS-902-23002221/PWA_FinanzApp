import { clienteHttp } from '../../../services/clienteHttp.js'

export async function crearComentario({ nombre, correo, comentario }) {
  const { data } = await clienteHttp.post('/comentarios', {
    nombre: nombre.trim(),
    correo: correo.trim(),
    comentario: comentario.trim(),
  })
  return data
}

export async function listarComentarios({ pagina = 1, porPagina = 10, estado } = {}) {
  const query = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })
  if (estado) query.set('estado', estado)

  const respuesta = await clienteHttp.get(`/comentarios?${query}`)
  return {
    data: respuesta.data ?? [],
    paginacion: respuesta.paginacion ?? {
      pagina,
      porPagina,
      total: 0,
      totalPaginas: 0,
    },
  }
}

export async function cambiarEstadoComentario(idComentario, estado) {
  const { data } = await clienteHttp.patch(`/comentarios/${idComentario}/estado`, {
    estado,
  })
  return data
}
