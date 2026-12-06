import { clienteHttp } from '../../../services/clienteHttp.js'

export async function listarHilos() {
  const { data } = await clienteHttp.get('/asistente/hilos')
  return data
}

export async function obtenerHistorial(hiloId) {
  const { data } = await clienteHttp.get(`/asistente/hilos/${hiloId}`)
  return data
}

export async function enviarMensaje(texto, hiloId) {
  const { data } = await clienteHttp.post('/asistente/mensaje', {
    texto,
    hiloId: hiloId ?? null,
  })
  return data
}

export async function analizarTicket(imagen, hiloId, cartera) {
  const { data } = await clienteHttp.post('/asistente/ticket', {
    imagen,
    hiloId: hiloId ?? null,
    cartera: cartera ?? null,
  })
  return data
}

export function enviarFlujo(texto, hiloId, alEvento) {
  return clienteHttp.flujo(
    '/asistente/mensaje/flujo',
    { texto, hiloId: hiloId ?? null },
    alEvento,
  )
}

export async function confirmarPropuesta(mensajeId, confirmar) {
  const { data } = await clienteHttp.post('/asistente/confirmar', {
    mensajeId,
    confirmar,
  })
  return data
}

export async function eliminarHilo(hiloId) {
  await clienteHttp.delete(`/asistente/hilos/${hiloId}`)
}
