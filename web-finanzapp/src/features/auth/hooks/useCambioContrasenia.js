import { useState } from 'react'
import { cambiarContrasenia } from '../services/authApi.js'
import { CONTRASENIA_VALIDA } from '../../../utils/validaciones.js'

const FORMULARIO_VACIO = { actual: '', nueva: '', confirmar: '' }

// valida los campos antes de llamar al backend
function validar({ actual, nueva, confirmar }) {
    const errores = {}

    if (!actual.trim()) {
        errores.actual = 'Ingresa tu contraseña actual.'
    }

    if (!CONTRASENIA_VALIDA.test(nueva)) {
        errores.nueva = 'Usa al menos 8 caracteres, una mayúscula y un número.'
    } else if (nueva === actual) {
        errores.nueva = 'La contraseña nueva debe ser distinta a la actual.'
    }

    if (!confirmar) {
        errores.confirmar = 'Confirma tu contraseña nueva.'
    } else if (confirmar !== nueva) {
        errores.confirmar = 'Las contraseñas no coinciden.'
    }

    return errores
}

export default function useCambioContrasenia({ alCambiar }) {
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
    const [errores, setErrores] = useState({})
    const [error, setError] = useState('')
    const [cargando, setCargando] = useState(false)

    function actualizar(campo) {
        return (evento) => {
            setError('')
            setErrores((actuales) => ({ ...actuales, [campo]: '' }))
            setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
        }
    }

    async function guardar(evento) {
        evento.preventDefault()

        const nuevosErrores = validar(formulario)
        setErrores(nuevosErrores)
        setError('')

        if (Object.keys(nuevosErrores).length > 0) return

        setCargando(true)

        try {
            await cambiarContrasenia({ actual: formulario.actual, nueva: formulario.nueva })
            alCambiar?.()
        } catch (fallo) {
            setError(
                fallo.status ? fallo.message : 'No pudimos cambiar la contraseña. Revisa tu conexión.' )
        } finally {
            setCargando(false)
        }
    }

    return {
        formulario,
        errores,
        error,
        cargando,
        actualizar,
        guardar,
    }
}
