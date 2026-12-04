import { clienteHttp } from '../../../services/clienteHttp.js'

export async function crearComentario({ nombre, correo, comentario }) {
  const { data } = await clienteHttp.post('/comentarios', {
    nombre: nombre.trim(),
    correo: correo.trim(),
    comentario: comentario.trim(),
  })
  return data
}
