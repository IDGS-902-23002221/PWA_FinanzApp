import { useEffect, useState } from 'react'
import { listarTrabajadores } from '../services/trabajadoresApi.js'

const POR_PAGINA = 10

export default function useTrabajadoresAdmin() {
    const [trabajadores, setTrabajadores] = useState([])
    const [paginacion, setPaginacion] = useState(null)
    const [pagina, setPagina] = useState(1)
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [recarga, setRecarga] = useState(0)
    const [estado, setEstado] = useState('ACTIVO')

    // carga la pagina actual de trabajadores
    useEffect(() => {
        let vigente = true

        async function cargar() {
            setCargando(true)
            setError('')

            try {
                const datos = await listarTrabajadores({ pagina, porPagina: POR_PAGINA,estado })

                if (!vigente) return

                // si la pagina quedo vacia, vuelve una atras
                if (datos.trabajadores.length === 0 && pagina > 1) {
                    setPagina((actual) => actual - 1)
                    return
                }

                setTrabajadores(datos.trabajadores)
                setPaginacion(datos.paginacion)
            } catch (fallo) {
                if (!vigente) return

                setTrabajadores([])
                setPaginacion(null)
                setError(
                    fallo.message || 'No se pudieron obtener los trabajadores.'
                )
            } finally {
                if (vigente) setCargando(false)
            }
        }

        cargar()

        return () => {
            vigente = false
        }
    }, [pagina, recarga, estado])

    function cambiarEstado(nuevoEstado) {
        setEstado(nuevoEstado)
        setPagina(1)
    }

    return {
        trabajadores,
        paginacion,
        pagina,
        cargando,
        error,
        setPagina,
        recargar: () => setRecarga((actual) => actual + 1),
        estado,
        cambiarEstado
    }
}