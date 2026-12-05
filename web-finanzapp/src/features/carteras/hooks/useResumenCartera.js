import { useEffect, useState } from 'react'
import { listarPeriodos } from '../services/carterasApi.js'
import { listarTransacciones } from '../../transacciones/services/transaccionesApi.js'

export default function useResumenCartera(id, { recarga, periodoId }) {
  const [ultimas, setUltimas] = useState([])
  const [errorUltimas, setErrorUltimas] = useState('')
  const [periodos, setPeriodos] = useState([])

  useEffect(() => {
    let vigente = true

    listarPeriodos(id)
      .then((datos) => {
        if (vigente) setPeriodos(datos ?? [])
      })
      .catch(() => {
        if (vigente) setPeriodos([])
      })

    return () => {
      vigente = false
    }
  }, [id, recarga])

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setErrorUltimas('')
      try {
        const datos = await listarTransacciones(id, {
          porPagina: 5,
          periodoId: periodoId || undefined,
        })
        if (vigente) setUltimas(datos?.items ?? [])
      } catch (err) {
        if (vigente) setErrorUltimas(err.message)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [id, recarga, periodoId])

  return { ultimas, errorUltimas, periodos }
}
