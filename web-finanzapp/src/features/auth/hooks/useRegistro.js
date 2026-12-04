import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registrar } from '../services/authApi.js'
import { CONTRASENIA_VALIDA, CORREO_VALIDO } from '../../../utils/validaciones.js'

const FORMULARIO_INICIAL = {
  nombreUsuario: '',
  apaterno: '',
  amaterno: '',
  correo: '',
  contrasenia: '',
  confirmacion: '',
}

export default function useRegistro() {
  const navegar = useNavigate()
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL)
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  function cambiarCampo(campo, valor) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: '' }))
    setError('')
  }

  function validar() {
    const nuevosErrores = {}

    if (!formulario.nombreUsuario.trim()) {
      nuevosErrores.nombreUsuario = 'Ingresa tu nombre.'
    }
    if (!formulario.apaterno.trim()) {
      nuevosErrores.apaterno = 'Ingresa tu apellido paterno.'
    }
    if (!formulario.correo.trim()) {
      nuevosErrores.correo = 'Ingresa tu correo electrónico.'
    } else if (!CORREO_VALIDO.test(formulario.correo.trim())) {
      nuevosErrores.correo = 'Ingresa un correo válido.'
    }
    if (!CONTRASENIA_VALIDA.test(formulario.contrasenia)) {
      nuevosErrores.contrasenia =
        'Usa al menos 8 caracteres, una mayúscula y un número.'
    }
    if (!formulario.confirmacion) {
      nuevosErrores.confirmacion = 'Confirma tu contraseña.'
    } else if (formulario.confirmacion !== formulario.contrasenia) {
      nuevosErrores.confirmacion = 'Las contraseñas no coinciden.'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError('')
    if (!validar()) return

    setCargando(true)
    try {
      const respuesta = await registrar({
        nombreUsuario: formulario.nombreUsuario.trim(),
        apaterno: formulario.apaterno.trim(),
        amaterno: formulario.amaterno.trim(),
        correo: formulario.correo.trim().toLowerCase(),
        contrasenia: formulario.contrasenia,
      })

      navegar('/login', {
        replace: true,
        state: { mensaje: respuesta.mensaje || 'Tu cuenta se creó correctamente.' },
      })
    } catch (fallo) {
      setError( fallo.status ? fallo.message : 'No pudimos crear tu cuenta. Revisa tu conexión e intenta de nuevo.')
    } finally {
      setCargando(false)
    }
  }

  return { formulario, errores, error, cargando, cambiarCampo, enviar }
}