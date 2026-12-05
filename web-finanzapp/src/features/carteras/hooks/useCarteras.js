import { useEffect, useState } from 'react'
import { filtrarCarteras } from '../services/carterasApi.js'

const FILTROS_INICIALES = {
  estado: 'ACTIVA',
  tipo: '',
  rol: 'PROPIETARIO',
  busqueda: '',
}

export default function useCarteras() {
  const [carteras, setCarteras] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [totales, setTotales] = useState(null)

  useEffect(() => {
    const temporizador = setTimeout(() => {
      setFiltros((actual) => {
        const busqueda = texto.trim()
        return actual.busqueda === busqueda ? actual : { ...actual, busqueda }
      })
    }, 300)

    return () => clearTimeout(temporizador)
  }, [texto])

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setCargando(true)
      setError('')

      try {
        const datos = await filtrarCarteras(filtros)
        if (!vigente) return
        setCarteras(datos.carteras)
        setTotales(datos.totales ?? null)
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
  }, [filtros, recarga])

  const hayFiltros =
    filtros.estado !== FILTROS_INICIALES.estado ||
    filtros.tipo !== FILTROS_INICIALES.tipo ||
    filtros.rol !== FILTROS_INICIALES.rol ||
    filtros.busqueda !== FILTROS_INICIALES.busqueda

  const cambiarFiltro = (cambio) =>
    setFiltros((actual) => ({ ...actual, ...cambio }))

  const alternarRol = (rol) =>
    setFiltros((actual) => ({
      ...actual,
      rol: actual.rol === rol ? '' : rol,
    }))

  const alternarEstado = (estado) =>
    setFiltros((actual) => ({
      ...actual,
      estado: actual.estado === estado ? 'ACTIVA' : estado,
    }))

  const limpiarFiltros = () => {
    setTexto('')
    setFiltros(FILTROS_INICIALES)
  }

  return {
    carteras,
    filtros,
    texto,
    setTexto,
    totales,
    cargando,
    error,
    hayFiltros,
    cambiarFiltro,
    alternarRol,
    alternarEstado,
    limpiarFiltros,
    recargar: () => setRecarga((actual) => actual + 1),
  }
}
