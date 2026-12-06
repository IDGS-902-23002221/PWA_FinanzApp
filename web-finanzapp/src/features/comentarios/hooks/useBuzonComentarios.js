import { useCallback, useEffect, useState } from 'react'
import {
  cambiarEstadoComentario,
  listarComentarios,
} from '../services/comentariosApi.js'

const PAGINACION_INICIAL = { pagina: 1, porPagina: 10, total: 0, totalPaginas: 0 }
const TEXTO_ESTADO = {
  PENDIENTE: 'pendiente',
  EN_PROCESO: 'en proceso',
  COMPLETADO: 'completado',
}

export default function useBuzonComentarios() {
  const [estado, setEstado] = useState('PENDIENTE')
  const [pagina, setPagina] = useState(1)
  const [comentarios, setComentarios] = useState([])
  const [paginacion, setPaginacion] = useState(PAGINACION_INICIAL)
  const [cargando, setCargando] = useState(true)
  const [actualizandoId, setActualizandoId] = useState(null)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    let vigente = true

    listarComentarios({ pagina, porPagina: 10, estado })
      .then((respuesta) => {
        if (!vigente) return
        const totalPaginas = respuesta.paginacion?.totalPaginas ?? 0
        if (totalPaginas > 0 && pagina > totalPaginas) {
          setPagina(totalPaginas)
          return
        }
        setComentarios(respuesta.data ?? [])
        setPaginacion(respuesta.paginacion ?? PAGINACION_INICIAL)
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
  }, [estado, pagina, recarga])

  const seleccionarEstado = (nuevoEstado) => {
    if (nuevoEstado === estado) return
    setCargando(true)
    setError('')
    setEstado(nuevoEstado)
    setPagina(1)
  }

  const seleccionarPagina = (nuevaPagina) => {
    if (nuevaPagina === pagina) return
    setCargando(true)
    setError('')
    setPagina(nuevaPagina)
  }

  const actualizarEstado = useCallback(async (idComentario, nuevoEstado) => {
    setActualizandoId(idComentario)
    setError('')
    setMensaje('')
    try {
      await cambiarEstadoComentario(idComentario, nuevoEstado)
      setMensaje(`Comentario marcado como ${TEXTO_ESTADO[nuevoEstado]}.`) 
      setCargando(true)
      setRecarga((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setActualizandoId(null)
    }
  }, [])

  return {
    estado,
    seleccionarEstado,
    comentarios,
    paginacion,
    pagina,
    setPagina: seleccionarPagina,
    cargando,
    actualizandoId,
    error,
    actualizarEstado,
    mensaje,
    limpiarMensaje: () => setMensaje(''),
  }
}
