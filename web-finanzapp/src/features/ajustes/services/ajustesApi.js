import { clienteHttp } from '../../../services/clienteHttp.js'

export async function obtenerPreferencias() {
  const respuesta = await clienteHttp.get('/auth/preferencias')
  return respuesta.data
}

export async function guardarPreferencias(cambios) {
  const respuesta = await clienteHttp.put('/auth/preferencias', cambios)
  return respuesta.data
}

export async function editarDatosPersonales({ nombreUsuario, apaterno, amaterno }) {
  const respuesta = await clienteHttp.put('/auth/editar_cuenta', {
    nombreUsuario,
    apaterno,
    amaterno,
  })

  return respuesta.data
}

export function cambiarContrasenia({ actual, nueva }) {
  return clienteHttp.post('/auth/cambiar', { actual, nueva })
}

export function desactivarCuenta(contrasenia) {
  return clienteHttp.post('/auth/desactivar', { contrasenia })
}