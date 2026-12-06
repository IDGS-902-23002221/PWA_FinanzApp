import { useEffect, useState } from 'react'
import { obtenerMetricas } from '../services/adminApi.js'

export default function useMetricasAdmin() {
  const [metricas, setMetricas] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true
    obtenerMetricas()
      .then((datos) => {
        if (vigente) setMetricas(datos)
      })
      .catch((err) => {
        if (vigente) setError(err.message)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [])

  return { metricas, cargando, error }
}
