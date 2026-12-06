// Cliente HTTP único de la aplicación. Adjunta el JWT y renueva la sesión cuando expira.

const API_URL = import.meta.env.VITE_API_URL ?? ''

// Promesa compartida para renovar una sola vez ante 401 concurrentes.
let renovacionEnCurso

export function limpiarSesion() {
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('usuario')
}

function expirarSesion() {
  limpiarSesion()
  window.dispatchEvent(new Event('sesion-expirada'))
}

async function renovarSesion() {
  if (!renovacionEnCurso) {
    renovacionEnCurso = (async () => {
      const refreshToken = localStorage.getItem('refreshToken')

      if (!refreshToken) return false

      try {
        const respuesta = await fetch(`${API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        })

        if (!respuesta.ok) return false

        const { data } = await respuesta.json()
        if (!data?.access_token) return false

        localStorage.setItem('token', data.access_token)
        return true
      } catch {
        return false
      }
    })().finally(() => {
      renovacionEnCurso = undefined
    })
  }

  const renovada = await renovacionEnCurso
  if (!renovada) expirarSesion()
  return renovada
}

async function crearError(respuesta, ruta) {
  let mensaje = `Error ${respuesta.status} al llamar ${ruta}`

  if (respuesta.headers.get('content-type')?.includes('application/json')) {
    const cuerpo = await respuesta.json()
    mensaje = cuerpo?.mensaje || mensaje
  }

  const error = new Error(mensaje)
  error.status = respuesta.status
  return error
}

async function peticion(ruta, opciones = {}, reintentar = true) {
  const token = localStorage.getItem('token')
  const headers = {
    ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opciones.headers,
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers,
  })

  // El access token dura 15 minutos: se renueva una vez y se repite la llamada.
  if (respuesta.status === 401 && reintentar && !['/auth/login', '/auth/refresh'].includes(ruta)) {
    if (await renovarSesion()) {
      return peticion(ruta, opciones, false)
    }
    expirarSesion()
  }

  if (!respuesta.ok) throw await crearError(respuesta, ruta)
  if (respuesta.status === 204) return null

  return respuesta.json()
}

export const clienteHttp  = {
  get: (ruta) => peticion(ruta),
  post: (ruta, cuerpo) =>
    peticion(ruta, { method: 'POST', body: JSON.stringify(cuerpo) }),
  put: (ruta, cuerpo) =>
    peticion(ruta, { method: 'PUT', body: JSON.stringify(cuerpo) }),
  patch: (ruta, cuerpo) =>
    peticion(ruta, { method: 'PATCH', body: JSON.stringify(cuerpo) }),
  delete: (ruta, cuerpo) =>
    peticion(ruta, {
      method: 'DELETE',
      ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
    }),
  // Descargas (CSV, PDF): devuelve el archivo en vez de JSON.
  blob: async (ruta) => {
    const token = localStorage.getItem('token')
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!respuesta.ok) throw crearError(respuesta, ruta)
    return respuesta.blob()
  },
  archivo: async (ruta) => {
    const token = localStorage.getItem('token')
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })

    if (!respuesta.ok) throw await crearError(respuesta, ruta)

    const disposicion = respuesta.headers.get('Content-Disposition') ?? ''
    const coincidencia = disposicion.match(/filename="([^"]+)"/i)

    return {
      blob: await respuesta.blob(),
      nombre: coincidencia?.[1] ?? 'archivo',
    }
  },
  // Flujo SSE: entrega cada evento al llamador mientras llega.
  flujo: async (ruta, cuerpo, alEvento) => {
    async function conectar(reintentar) {
      const token = localStorage.getItem('token')
      const respuesta = await fetch(`${API_URL}${ruta}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(cuerpo),
      })
      if (respuesta.status === 401 && reintentar) {
        if (await renovarSesion()) return conectar(false)
        expirarSesion()
      }
      if (!respuesta.ok) throw await crearError(respuesta, ruta)
      return respuesta
    }

    const respuesta = await conectar(true)
    const lector = respuesta.body.getReader()
    const decodificador = new TextDecoder()
    let pendiente = ''
    for (;;) {
      const { value, done } = await lector.read()
      if (done) break
      pendiente += decodificador.decode(value, { stream: true })
      const bloques = pendiente.split('\n\n')
      pendiente = bloques.pop()
      for (const bloque of bloques) {
        const evento = bloque.match(/^event: (.+)$/m)?.[1]
        const datos = bloque.match(/^data: (.+)$/m)?.[1]
        if (!evento || !datos) continue
        alEvento(evento, JSON.parse(datos))
      }
    }
  },
}
