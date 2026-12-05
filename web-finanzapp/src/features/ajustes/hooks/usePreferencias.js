import { useCallback, useContext, useEffect, useState } from 'react'
import { ThemeContext } from '../../../context/ThemeContext.js'
import {
  obtenerPreferencias,
  guardarPreferencias as guardarPreferenciasApi,
} from '../services/ajustesApi.js'

export function usePreferencias() {
  const { cambiarTema } = useContext(ThemeContext)
  const [preferencias, setPreferencias] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let vigente = true

    async function cargar() {
      try {
        const datos = await obtenerPreferencias()
        if (!vigente) return

        setPreferencias(datos)
        const temaGuardado = datos.tema.toLowerCase()
        const temaActual = localStorage.getItem('tema') ?? 'claro'
        if (temaGuardado !== temaActual) cambiarTema(temaGuardado)
      } catch (errorCarga) {
        if (vigente) setError(errorCarga.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [cambiarTema, intento])

  const recargar = useCallback(() => {
    setCargando(true)
    setError('')
    setIntento((actual) => actual + 1)
  }, [])

  const guardarCambios = useCallback(
    async (cambios) => {
      setGuardando(true)
      setError('')

      try {
        const datosActualizados = await guardarPreferenciasApi(cambios)
        setPreferencias(datosActualizados)

        const temaGuardado = datosActualizados.tema.toLowerCase()
        const temaActual = localStorage.getItem('tema') ?? 'claro'
        if (temaGuardado !== temaActual) cambiarTema(temaGuardado)

        return true
      } catch (errorGuardado) {
        setError(errorGuardado.message)
        return false
      } finally {
        setGuardando(false)
      }
    },
    [cambiarTema],
  )

  return {
    preferencias,
    cargando,
    guardando,
    error,
    guardarCambios,
    recargar,
  }
}
