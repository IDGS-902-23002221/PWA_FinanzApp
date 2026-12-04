import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { solicitarRecuperacion } from '../services/authApi.js'
import { CORREO_VALIDO } from '../../../utils/validaciones.js'

export default function useRecuperarContrasenia() {
  const navegar = useNavigate()
  const [correo, setCorreo] = useState('')
  const [errorCorreo, setErrorCorreo] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function cambiarCorreo(valor) {
    setCorreo(valor)
    setErrorCorreo('')
    setError('')
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError('')
    const correoNormalizado = correo.trim().toLowerCase()

    if (!correoNormalizado) {
      setErrorCorreo('Ingresa tu correo electrónico.')
      return
    }
    if (!CORREO_VALIDO.test(correoNormalizado)) {
      setErrorCorreo('Ingresa un correo válido.')
      return
    }

    setErrorCorreo('')
    setCargando(true)
    try {
      const respuesta = await solicitarRecuperacion(correoNormalizado)
      navegar('/restablecer', {
        state: {
          correo: correoNormalizado,
          mensaje:
            respuesta.mensaje ||
            'Si el correo está registrado, recibirás instrucciones para continuar.',
        },
      })
    } catch (fallo) {
      setError(
        fallo.status
          ? fallo.message
          : 'No pudimos procesar la solicitud. Revisa tu conexión e intenta de nuevo.',
      )
    } finally {
      setCargando(false)
    }
  }

  return { correo, errorCorreo, error, cargando, cambiarCorreo, enviar }
}