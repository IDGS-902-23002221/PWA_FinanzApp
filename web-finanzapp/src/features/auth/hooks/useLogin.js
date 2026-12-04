import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constants.js'
import { CORREO_VALIDO } from '../../../utils/validaciones.js'

export default function useLogin() {
  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [correo, setCorreo] = useState('')
  const [contrasenia, setContrasenia] = useState('')
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function validar() {
    const nuevosErrores = {}

    if (!correo.trim()) {
      nuevosErrores.correo = 'Ingresa tu correo electrónico.'
    } else if (!CORREO_VALIDO.test(correo.trim())) {
      nuevosErrores.correo = 'Ingresa un correo válido.'
    }

    if (!contrasenia) {
      nuevosErrores.contrasenia = 'Ingresa tu contraseña.'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  function cambiarCorreo(valor) {
    setCorreo(valor)
    setErrores((actuales) => ({ ...actuales, correo: '' }))
  }

  function cambiarContrasenia(valor) {
    setContrasenia(valor)
    setErrores((actuales) => ({ ...actuales, contrasenia: '' }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError('')
    if (!validar()) return

    setCargando(true)
    try {
      const sesion = await iniciarSesion({
        correo: correo.trim().toLowerCase(),
        contrasenia,
      })
      const destino =
        location.state?.from?.pathname || PANEL_POR_ROL[sesion.usuario.rol] || '/'
      navigate(destino, { replace: true })
    } catch (fallo) {
      setError(
        fallo.status
          ? fallo.message
          : 'No pudimos iniciar sesión. Revisa tu conexión e intenta de nuevo.',
      )
    } finally {
      setCargando(false)
    }
  }

  return {
    correo,
    contrasenia,
    errores,
    error,
    mensaje: location.state?.mensaje,
    cargando,
    cambiarCorreo,
    cambiarContrasenia,
    enviar,
  }
}
