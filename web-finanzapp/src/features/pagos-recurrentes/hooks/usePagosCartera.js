import { useEffect, useState } from 'react'
import { listarCategorias } from '../../categorias/services/categoriasApi.js'
import { listarPagos } from '../services/pagosApi.js'

export default function usePagosCartera(id) {
  const [pagos, setPagos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setCargando(true)
      setError('')

      try {
        const [datos, listaCategorias] = await Promise.all([
          listarPagos(id),
          listarCategorias(id, 'GASTO'),
        ])
        if (!vigente) return
        setPagos(datos.pagos)
        setCategorias(listaCategorias)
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
  }, [id, recarga])

  return {
    pagos,
    categorias,
    cargando,
    error,
    recarga,
    recargar: () => setRecarga((actual) => actual + 1),
  }
}
