import { useState } from 'react'
import { crearTrabajador, editarTrabajador } from '../services/trabajadoresApi.js'

const CORREO_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

// valores iniciales del formulario
function valoresIniciales(trabajador) {
    if (!trabajador) {
        return { nombreUsuario: '', apaterno: '', amaterno: '', correo: '' }
    }

    return {
        nombreUsuario: trabajador.nombreUsuario ?? '',
        apaterno: trabajador.apaterno ?? '',
        amaterno: trabajador.amaterno ?? '',
        correo: trabajador.correo ?? '',
    }
}

// validaciones del formulario
function validar({ nombreUsuario, apaterno, correo }) {
    const errores = {}

    if (!nombreUsuario.trim()) {
        errores.nombreUsuario = 'Escribe el nombre.'
    }

    if (!apaterno.trim()) {
        errores.apaterno = 'Escribe el primer apellido.'
    }

    if (!correo.trim()) {
        errores.correo = 'Escribe el correo.'
    } else if (!CORREO_VALIDO.test(correo.trim())) {
        errores.correo = 'El correo no tiene un formato válido.'
    }

    return errores
}

export default function useFormularioTrabajador({ trabajador, onGuardado }) {
    const esEdicion = Boolean(trabajador)
    const [formulario, setFormulario] = useState(() => valoresIniciales(trabajador))
    const [errores, setErrores] = useState({})
    const [errorEnvio, setErrorEnvio] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [temporal, setTemporal] = useState('')

    function actualizar(campo) {
        return (evento) => {
            setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
        }
    }

    async function guardar(evento) {
        evento.preventDefault()

        const encontrados = validar(formulario)
        setErrores(encontrados)
        setErrorEnvio('')

        if (Object.keys(encontrados).length > 0) return

        setEnviando(true)

        try {
            // si hay trabajador, edita, sino, crea
            if (esEdicion) {
                await editarTrabajador(trabajador.idUsuario, formulario)
                onGuardado()
                return
            }

            const { contraseniaTemporal } = await crearTrabajador(formulario)
            setTemporal(contraseniaTemporal)
            onGuardado()
        } catch (fallo) {
            setErrorEnvio(fallo.message || 'No se pudo guardar el trabajador.')
        } finally {
            setEnviando(false)
        }
    }

    return {
        esEdicion,
        formulario,
        errores,
        errorEnvio,
        enviando,
        temporal,
        actualizar,
        guardar,
    }
}