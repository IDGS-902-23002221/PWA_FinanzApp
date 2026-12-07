import { useState } from 'react'
import { crearCartera, editarCartera } from '../services/carterasApi.js'
import { admitePeriodo } from '../utils/reglas.js'
import { validarCartera, valoresInicialesCartera } from '../validaciones/validacion.js'
import { limpiarMonto } from '../../../utils/numeros.js'

export default function useFormularioCartera(cartera, onGuardada) {
  const esEdicion = Boolean(cartera)
  const [formulario, setFormulario] = useState(() => valoresInicialesCartera(cartera))
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const conPeriodo = Boolean(formulario.categoria) && admitePeriodo(formulario.categoria)

  const actualizar = (campo) => (evento) => {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  const actualizarPresupuesto = (evento) => {
    setErrores((actuales) => ({ ...actuales, presupuesto: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, presupuesto: limpiarMonto(evento.target.value) }))
  }

  const cambiarCategoria = (evento) => {
    const categoria = evento.target.value
    setErrores((actuales) => ({ ...actuales, categoria: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({
      ...actual,
      categoria,
      ...(admitePeriodo(categoria)
        ? {}
        : { presupuesto: '', fechaInicio: '', fechaFin: '' }),
    }))
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    const nuevosErrores = validarCartera(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setEnviando(true)
    setErrorEnvio('')
    try {
      if (esEdicion) {
        await editarCartera(cartera.id, formulario)
      } else {
        await crearCartera(formulario)
      }
      onGuardada()
    } catch (err) {
      setErrorEnvio(err.message)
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
    conPeriodo,
    actualizar,
    actualizarPresupuesto,
    cambiarCategoria,
    enviar,
  }
}
