import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext.jsx'
import { iniciarSesion as iniciarSesionApi, cerrarSesionApi } from '../features/auth/services/authApi.js'
import { limpiarSesion } from '../services/clienteHttp.js'

function leerSesion() {
  try {
    const token = localStorage.getItem('token')
    const refreshToken = localStorage.getItem('refreshToken')
    const usuario = JSON.parse(localStorage.getItem('usuario') || 'null')

    if (!token || !refreshToken || !usuario) {
      limpiarSesion()
      return null
    }

    return {
      usuario,
      debeCambiarContrasenia: localStorage.getItem('debeCambiarContrasenia') === 'true'
    }
  } catch {
    limpiarSesion()
    return null
  }
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion)

  const iniciarSesion = useCallback(async (credenciales) => {
    const nuevaSesion = await iniciarSesionApi(credenciales)

    localStorage.setItem('token', nuevaSesion.token)
    localStorage.setItem('refreshToken', nuevaSesion.refreshToken)
    localStorage.setItem('usuario', JSON.stringify(nuevaSesion.usuario))
    localStorage.setItem(
      'debeCambiarContrasenia',
      String(nuevaSesion.debeCambiarContrasenia),
    )

    setSesion(nuevaSesion)
    return nuevaSesion
  }, [])

  const actualizarUsuario = useCallback(
    (datosActualizados) => {
      if (!sesion) return

      const usuario = {
        ...sesion.usuario,
        ...datosActualizados,
        // El rol de sesión sigue siendo el normalizado que usa el frontend.
        rol: sesion.usuario.rol,
      }

      const sesionActualizada = { ...sesion, usuario }

      localStorage.setItem('usuario', JSON.stringify(usuario))
      setSesion(sesionActualizada)
    },
    [sesion],
  )

  const cerrarSesion = useCallback(async () => {
    try {
      await cerrarSesionApi()
    } catch {
      // Se limpia localmente aunque el servidor no esté disponible.
    } finally {
      limpiarSesion()
      setSesion(null)
    }
  }, [])

  const finalizarCambioContrasenia = useCallback(() => {
    localStorage.setItem('debeCambiarContrasenia', 'false')
    setSesion((actual) => ({
      ...actual,
      debeCambiarContrasenia: false,
    }))
  }, [])

  useEffect(() => {
    const manejarExpiracion = () => setSesion(null)
    window.addEventListener('sesion-expirada', manejarExpiracion)
    return () => window.removeEventListener('sesion-expirada', manejarExpiracion)
  }, [])

  const valor = useMemo(
    () => ({
      usuario: sesion?.usuario ?? null,
      debeCambiarContrasenia: sesion?.debeCambiarContrasenia ?? false,
      iniciarSesion,
      cerrarSesion,
      finalizarCambioContrasenia,
      actualizarUsuario,
    }),
    [sesion, iniciarSesion, cerrarSesion, finalizarCambioContrasenia, actualizarUsuario],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
