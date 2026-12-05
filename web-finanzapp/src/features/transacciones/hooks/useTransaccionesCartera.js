import { useEffect, useState } from 'react'
import { listarPeriodos } from '../../carteras/services/carterasApi.js'
import { listarTransacciones } from '../services/transaccionesApi.js'

const PAGINACION_INICIAL = { pagina: 1, porPagina: 5, total: 0, totalPaginas: 0 }
const TOTALES_INICIALES = { totalIngresos: 0, totalGastos: 0, balance: 0 }

export default function useTransaccionesCartera(id, { esHogar, recarga }) {
  const [items, setItems] = useState([])
  const [paginacion, setPaginacion] = useState(PAGINACION_INICIAL)
  const [totales, setTotales] = useState(TOTALES_INICIALES)
  const [pagina, setPagina] = useState(1)
  const [porPagina, setPorPagina] = useState(5)
  const [periodoId, setPeriodoId] = useState('')
  const [periodos, setPeriodos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setCargando(true)
      setError('')
      try {
        const datos = await listarTransacciones(id, {
          pagina,
          porPagina,
          periodoId: periodoId || undefined,
        })
        if (!vigente) return
        setItems(datos?.items ?? [])
        setPaginacion(datos?.paginacion ?? { ...PAGINACION_INICIAL, pagina, porPagina })
        setTotales(datos?.totales ?? TOTALES_INICIALES)
      } catch (err) {
        if (vigente) setError(err.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [id, pagina, porPagina, periodoId, recarga])

  useEffect(() => {
    if (!esHogar) return undefined

    let vigente = true
    listarPeriodos(id)
      .then((datos) => {
        if (vigente) setPeriodos(datos ?? [])
      })
      .catch(() => {})

    return () => {
      vigente = false
    }
  }, [id, esHogar])

  return {
    items,
    paginacion,
    totales,
    pagina,
    porPagina,
    periodoId,
    periodos,
    cargando,
    error,
    setPagina,
    setPorPagina,
    setPeriodoId: (valor) => {
      setPeriodoId(valor)
      setPagina(1)
    },
  }
}
