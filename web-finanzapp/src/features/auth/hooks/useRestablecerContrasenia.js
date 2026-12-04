import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  restablecerContrasenia,
  verificarCodigoRecuperacion,
} from '../services/authApi.js'
import { CONTRASENIA_VALIDA } from '../../../utils/validaciones.js'

export default function useRestablecerContrasenia() {
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const correo = ubicacion.state?.correo || ''
  const [paso, setPaso] = useState('codigo')
  const [codigo, setCodigo] = useState('')
  const [contrasenia, setContrasenia] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState(ubicacion.state?.mensaje || '')
  const [cargando, setCargando] = useState(false)

  async function verificar(evento) {
    evento.preventDefault()
    setError('')

    if (!codigo.trim()) {
      setErrores({ codigo: 'Ingresa el código que recibiste.' })
      return
    }

    setErrores({})
    setCargando(true)
    try {
      const respuesta = await verificarCodigoRecuperacion({
        correo,
        codigo: codigo.trim(),
      })
      setPaso('contrasenia')
      setMensaje(respuesta.mensaje || 'Código verificado. Ahora crea una contraseña nueva.')
    } catch (fallo) {
      setError(
        fallo.status
          ? fallo.message
          : 'No pudimos verificar el código. Revisa tu conexión e intenta de nuevo.',
      )
    } finally {
      setCargando(false)
    }
  }

  function cambiarCodigo(valor) {
    setCodigo(valor)
    setErrores({})
    setError('')
  }

  function cambiarContrasenia(valor) {
    setContrasenia(valor)
    setErrores((actuales) => ({ ...actuales, contrasenia: '' }))
    setError('')
  }

  function cambiarConfirmacion(valor) {
    setConfirmacion(valor)
    setErrores((actuales) => ({ ...actuales, confirmacion: '' }))
    setError('')
  }

  function volverAlCodigo() {
    setPaso('codigo')
    setError('')
    setMensaje('')
  }

  async function restablecer(evento) {
    evento.preventDefault()
    setError('')
    const nuevosErrores = {}

    if (!CONTRASENIA_VALIDA.test(contrasenia)) {
      nuevosErrores.contrasenia =
        'Usa al menos 8 caracteres, una mayúscula y un número.'
    }
    if (!confirmacion) {
      nuevosErrores.confirmacion = 'Confirma tu contraseña.'
    } else if (confirmacion !== contrasenia) {
      nuevosErrores.confirmacion = 'Las contraseñas no coinciden.'
    }

    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setCargando(true)
    try {
      const respuesta = await restablecerContrasenia({
        correo,
        codigo: codigo.trim(),
        contrasenia,
      })
      navegar('/login', {
        replace: true,
        state: {
          mensaje:
            respuesta.mensaje || 'Tu contraseña se actualizó correctamente.',
        },
      })
    } catch (fallo) {
      setError(
        fallo.status
          ? fallo.message
          : 'No pudimos restablecer tu contraseña. Revisa tu conexión e intenta de nuevo.',
      )
    } finally {
      setCargando(false)
    }
  }

  return {
    correo,
    paso,
    codigo,
    contrasenia,
    confirmacion,
    errores,
    error,
    mensaje,
    cargando,
    cambiarCodigo,
    cambiarContrasenia,
    cambiarConfirmacion,
    verificar,
    restablecer,
    volverAlCodigo,
  }
}