import { useState } from 'react'
import { actualizarTransaccion, crearTransaccion } from '../services/transaccionesApi.js'
import { validarTransaccion } from '../validaciones/validacion.js'
import { limpiarMonto } from '../../../utils/numeros.js'
import { hoyISO } from '../../../utils/fechas.js'

function valoresIniciales(transaccion) {
  return {
    tipo: transaccion?.tipo ?? 'GASTO',
    monto: transaccion?.monto != null ? String(transaccion.monto) : '',
    fecha: transaccion?.fecha ?? hoyISO(),
    categoriaId: transaccion?.categoriaId ?? null,
    metodoPago: transaccion?.metodoPago ?? 'EFECTIVO',
    descripcion: transaccion?.descripcion ?? '',
  }
}

export default function useFormularioTransaccion({ idCartera, transaccion, onGuardada }) {
  const esEdicion = Boolean(transaccion)
  const [formulario, setFormulario] = useState(() => valoresIniciales(transaccion))
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)

  const actualizar = (campo) => (evento) => {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  const actualizarMonto = (evento) => {
    setErrores((actuales) => ({ ...actuales, monto: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, monto: limpiarMonto(evento.target.value) }))
  }

  const cambiarTipo = (_evento, nuevo) => {
    if (!nuevo) return
    setErrores((actuales) => ({ ...actuales, categoriaId: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, tipo: nuevo, categoriaId: null }))
  }

  const cambiarCategoria = (categoriaId) => {
    setErrores((actuales) => ({ ...actuales, categoriaId: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, categoriaId }))
  }

  const enviar = async (evento) => {
    evento.preventDefault()
    const nuevosErrores = validarTransaccion(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setEnviando(true)
    setErrorEnvio('')
    try {
      if (esEdicion) {
        await actualizarTransaccion(transaccion.idTransaccion, formulario)
      } else {
        await crearTransaccion(idCartera, formulario)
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
    actualizar,
    actualizarMonto,
    cambiarTipo,
    cambiarCategoria,
    enviar,
  }
}
