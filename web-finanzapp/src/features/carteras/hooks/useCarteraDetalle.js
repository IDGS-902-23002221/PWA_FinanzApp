import { useEffect, useRef, useState } from 'react'
import { obtenerCartera } from '../services/carterasApi.js'

export default function useCarteraDetalle(id, { recarga, periodoId }) {
  const [cartera, setCartera] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const primeraCarga = useRef(true)

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      if (primeraCarga.current) setCargando(true)
      setError('')

      try {
        const datos = await obtenerCartera(id, periodoId)
        if (vigente) setCartera(datos)
      } catch (err) {
        if (vigente) setError(err.message)
      } finally {
        if (vigente) {
          setCargando(false)
          primeraCarga.current = false
        }
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [id, recarga, periodoId])

  return { cartera, cargando, error }
}
