import { useEffect, useState } from 'react'
import { filtrarCarteras, listarPeriodos } from '../../carteras/services/carterasApi.js'
import { descargarReporte, obtenerVistaPreviaReporte } from '../services/reportesApi.js'
import { ETIQUETAS_TIPO, FILTROS_INICIALES, ORDEN_TIPOS } from '../constantes/constantes.js'
import { construirFiltros } from '../utils/filtros.js'

export default function useReportes() {
  const [carteras, setCarteras] = useState([])
  const [periodos, setPeriodos] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [reporte, setReporte] = useState(null)
  const [error, setError] = useState('')
  const [exportando, setExportando] = useState('')

  useEffect(() => {
    let vigente = true

    async function cargarCarteras() {
      try {
        const [activas, finalizadas] = await Promise.all([
          filtrarCarteras({ estado: 'ACTIVA' }),
          filtrarCarteras({ estado: 'FINALIZADA' }),
        ])
        const propias = [...activas.carteras, ...finalizadas.carteras].filter(
          (cartera) => cartera.rol === 'Propietario',
        )

        if (vigente) setCarteras(propias)
      } catch {
        if (vigente) setCarteras([])
      }
    }

    cargarCarteras()
    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => {
    if (!filtros.carteraId) return undefined

    let vigente = true
    listarPeriodos(filtros.carteraId)
      .then((datos) => {
        if (vigente) setPeriodos(datos)
      })
      .catch(() => {
        if (vigente) setPeriodos([])
      })

    return () => {
      vigente = false
    }
  }, [filtros.carteraId])

  // No se muestra el reporte hasta elegir la cartera y un periodo.
  const periodoListo =
    filtros.preset === 'personalizado'
      ? Boolean(filtros.fechaInicio && filtros.fechaFin)
      : Boolean(filtros.preset)
  const consultaLista = Boolean(filtros.carteraId) && periodoListo

  useEffect(() => {
    if (!consultaLista) return undefined

    let vigente = true
    obtenerVistaPreviaReporte(construirFiltros(filtros))
      .then((datos) => {
        if (!vigente) return
        setReporte(datos)
        setError('')
      })
      .catch((fallo) => {
        if (vigente) setError(fallo.message)
      })

    return () => {
      vigente = false
    }
  }, [filtros, consultaLista])

  let carterasFiltradas = carteras
  if (filtros.tipo) {
    carterasFiltradas = carteras.filter((cartera) => cartera.tipo === filtros.tipo)
  }

  const tiposDisponibles = ORDEN_TIPOS.filter((tipo) =>
    carteras.some((cartera) => cartera.tipo === tipo),
  )
  const opcionesTipo = [
    { valor: '', etiqueta: 'Todos los tipos' },
    ...tiposDisponibles.map((tipo) => ({
      valor: tipo,
      etiqueta: ETIQUETAS_TIPO[tipo],
    })),
  ]

  function cambiarFiltro(campo, valor) {
    setReporte(null)
    setError('')

    if (campo === 'tipo' || campo === 'carteraId') {
      setPeriodos([])
    }

    setFiltros((actuales) => {
      if (campo === 'tipo') {
        return {
          ...actuales,
          tipo: valor,
          carteraId: '',
          preset: '',
          fechaInicio: '',
          fechaFin: '',
        }
      }

      if (campo === 'carteraId') {
        const seleccionada = carteras.find(
          (cartera) => String(cartera.id) === String(valor),
        )

        return {
          ...actuales,
          carteraId: valor,
          tipo: seleccionada ? seleccionada.tipo : actuales.tipo,
          preset: '',
          fechaInicio: '',
          fechaFin: '',
        }
      }

      return { ...actuales, [campo]: valor }
    })
  }

  async function exportar(formato) {
    setExportando(formato)
    setError('')

    try {
      await descargarReporte(construirFiltros(filtros), formato)
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setExportando('')
    }
  }

  const cargando = consultaLista && !reporte && !error

  return {
    carterasFiltradas,
    periodos,
    filtros,
    reporte,
    error,
    cargando,
    opcionesTipo,
    cambiarFiltro,
    exportando,
    exportar,
  }
}
