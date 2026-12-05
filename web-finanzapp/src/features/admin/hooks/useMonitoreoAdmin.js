import { useEffect, useState } from 'react'
import { descargarRegistrosCsv, obtenerRegistros } from '../services/adminApi.js'

export default function useMonitoreoAdmin() {
  const [registros, setRegistros] = useState([])
  const [kpis, setKpis] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [exportando, setExportando] = useState(false)
  const [error, setError] = useState('')

  const cargar = async () => {
    setError('')
    setCargando(true)
    try {
      const datos = await obtenerRegistros()
      setRegistros(datos.registros)
      setKpis(datos.kpis)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let vigente = true
    obtenerRegistros()
      .then((datos) => {
        if (!vigente) return
        setRegistros(datos.registros)
        setKpis(datos.kpis)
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

  const exportar = async () => {
    setExportando(true)
    setError('')
    try {
      await descargarRegistrosCsv()
    } catch (err) {
      setError(err.message)
    } finally {
      setExportando(false)
    }
  }

  return { registros, kpis, cargando, exportando, error, cargar, exportar }
}
