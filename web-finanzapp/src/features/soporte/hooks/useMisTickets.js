import { useEffect, useState } from 'react'
import { listarTickets } from '../services/soporteApi.js'

const POR_PAGINA = 10

export default function useMisTickets(){
    const [filtro, setFiltro] = useState('')
    const [texto, setTexto] = useState('')
    const [busqueda, setBusqueda] = useState('')
    const [pagina, setPagina] = useState(1)
    const [tickets, setTickets] = useState([])
    const [paginacion, setPaginacion] = useState({ total: 0, totalPaginas: 0 })
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [recarga, setRecarga] = useState(0)

    // espera 300ms antes de buscar para no pedir en cada tecla
    useEffect(() => {
        const temporizador = setTimeout(() => {
        const limpio = texto.trim()
        setBusqueda((actual) => (actual === limpio ? actual : limpio))
        setPagina(1)
        }, 300)

        return () => clearTimeout(temporizador)
    }, [texto])

    // Carga los tickets cuando cambian filtro, busqueda, pagina o recarga.
    useEffect(() => {
        let vigente = true

        async function cargar(){
            setCargando(true)
            setError('')

            try{
                const datos = await listarTickets({
                    estado: filtro,
                    busqueda,
                    pagina,
                    porPagina: POR_PAGINA,
                })

                if (!vigente) return

                setTickets(datos.tickets ?? [])
                setPaginacion(datos.paginacion ?? { total: 0, totalPaginas: 0 })
            }catch(fallo){
                if (!vigente) return
                setTickets([])
                setPaginacion({ total: 0, totalPaginas: 0 })
                setError(fallo.message || 'No se pudieron obtener tus reportes.')
            }finally{
                if (vigente) setCargando(false)
            }
        }
        cargar()
        return () => {
            vigente = false 
        }
    }, [ filtro, busqueda, pagina, recarga])

    function cambiarFiltro(valor) {
        setFiltro(valor)
        setPagina(1)
    }

    return {
        filtro,
        texto,
        pagina,
        tickets,
        paginacion,
        cargando,
        error,
        porPagina: POR_PAGINA,
        setTexto,
        setPagina,
        cambiarFiltro,
        recargar: () => setRecarga((actual) => actual + 1),
    }
}