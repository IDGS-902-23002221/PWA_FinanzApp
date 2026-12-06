import { useEffect, useState } from 'react'
import { listarTickets } from '../services/adminApi.js'
import { listarTrabajadores } from '../../trabajadores/services/trabajadoresApi.js'
const FILTROS_INICIALES = {
    estado: '',
    categoria: '',
    prioridad: '',
    responsable: '',
    desde: '',
    hasta: '',
}

const POR_PAGINA = 20

export default function useTicketsAdmin() {
    const [tickets, setTickets] = useState([])
    const [filtros, setFiltros] = useState(FILTROS_INICIALES)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [pagina, setPagina] = useState(1)
    const [total, setTotal] = useState(0)
    const [totalPaginas, setTotalPaginas] = useState(0)
    const [seleccionadoId, setSeleccionadoId] = useState(null)
    const [recarga, setRecarga] = useState(0)
    const [trabajadores, setTrabajadores] = useState([])
    const [cargandoTrabajadores, setCargandoTrabajadores] = useState(true)
    const [errorAsignacion, setErrorAsignacion] = useState('')

    // Carga la pagina actual de tickets.
    useEffect(() => {
        let vigente = true

        async function cargar() {
            setCargando(true)
            setError('')

            try {
                const datos = await listarTickets({ ...filtros, pagina, porPagina: POR_PAGINA })
                if (!vigente) return

                setTickets(datos.tickets ?? [])
                setTotal(datos.paginacion?.total ?? 0)
                setTotalPaginas(datos.paginacion?.totalPaginas ?? 0)
                setSeleccionadoId((actual) => {
                    const existe = (datos.tickets ?? []).some((ticket) => ticket.idTicket === actual)
                    if (existe) return actual
                    return null
                })
            } catch (fallo) {
                if (!vigente) return
                setTickets([])
                setTotal(0)
                setTotalPaginas(0)
                setError(fallo.message || 'No se pudieron obtener los tickets.')
            } finally {
                if (vigente) setCargando(false)
            }
        }

        cargar()
        return () => { vigente = false }
    }, [filtros, pagina, recarga])

    // carga trabajadores para el selector de responsable
    useEffect(() => {
        let vigente = true

        async function cargarTrabajadores() {
            setCargandoTrabajadores(true)
            setErrorAsignacion('')

            try {
                const datos = await listarTrabajadores({ porPagina: 100 })
                if (vigente) setTrabajadores(datos.trabajadores ?? [])
            } catch (fallo) {
                if (vigente) setErrorAsignacion(fallo.message || 'No se pudieron obtener los trabajadores.')
            } finally {
                if (vigente) setCargandoTrabajadores(false)
            }
        }

        cargarTrabajadores()
        return () => { vigente = false }
    }, [])

    const seleccionado = tickets.find((ticket) => ticket.idTicket === seleccionadoId) ?? null
    const hayFiltros = Boolean(
        filtros.estado || filtros.categoria || filtros.prioridad || filtros.responsable || filtros.desde || filtros.hasta,
    )

    function cambiarFiltro(campo, valor) {
        setFiltros((actual) => ({ ...actual, [campo]: valor }))
        setPagina(1)
    }

    function limpiarFiltros() {
        setFiltros(FILTROS_INICIALES)
        setPagina(1)
    }

    return {
        tickets,
        setTickets,
        filtros,
        cargando,
        error,
        pagina,
        total,
        setTotal,
        totalPaginas,
        seleccionado,
        seleccionadoId,
        setSeleccionadoId,
        trabajadores,
        cargandoTrabajadores,
        errorAsignacion,
        setErrorAsignacion,
        hayFiltros,
        setPagina,
        recargar: () => setRecarga((actual) => actual + 1),
        cambiarFiltro,
        limpiarFiltros,
    }
}