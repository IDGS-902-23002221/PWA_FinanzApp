import { clienteHttp } from '../../../services/clienteHttp.js'

function normalizarUsuario(usuario) {
  return { ...usuario, rol: usuario.rolGlobal.toLowerCase() }
}

export async function iniciarSesion({ correo, contrasenia }) {
  const { data } = await clienteHttp.post('/auth/login', { correo, contrasenia,})

  return {
    token: data.access_token,
    refreshToken: data.refresh_token,
    usuario: normalizarUsuario(data.usuario),
    debeCambiarContrasenia: data.debeCambiarContrasenia,
  }
}

export function registrar(datos) {
  return clienteHttp.post('/auth/registro', datos)
}

export function solicitarRecuperacion(correo) {
  return clienteHttp.post('/auth/recuperar', { correo })
}

export function verificarCodigoRecuperacion(datos) {
  return clienteHttp.post('/auth/verificar-codigo', datos)
}

export function restablecerContrasenia(datos) {
  return clienteHttp.post('/auth/restablecer', datos)
}

export function solicitarReactivacion(correo) {
  return clienteHttp.post('/auth/reactivar', { correo })
}

export function confirmarReactivacion(datos) {
  return clienteHttp.post('/auth/reactivar/confirmar', datos)
}

export function cambiarContrasenia(datos) {
  return clienteHttp.post('/auth/cambiar', datos)
}

export function cerrarSesionApi() {
  return clienteHttp.post('/auth/logout', {})
}