import { useEffect, useState } from 'react'
import { filtrarCarteras, listarPeriodos} from '../../carteras/services/carterasApi.js'
import { descargarReporte, obtenerVistaPreviaReporte } from '../services/reportesApi.js'
import { ETIQUETAS_TIPO, FILTROS_INICIALES, ORDEN_TIPOS} from '../constantes.js'
import { construirFiltros, idPeriodoDePreset } from '../filtros.js'

export default function useReportes(){
    const [carteras, setCarteras] = useState([])
    const [periodos, setPeriodos] = useState([])
    const [filtros, setFiltros] = useState(FILTROS_INICIALES)
    const [reporte, setReporte] = useState(null)
    const [error, setError] = useState('')
    const [exportando, setExportando] = useState('')

    // carga solo las carteras donde el usuario es propietario  
    useEffect(() => {
        let vigente = true

        async function cargarCarteras() {
            try{
                const activas = await filtrarCarteras({ estado: 'ACTIVA' })
                const finalizadas = await filtrarCarteras({ estado: 'FINALIZADA' })
                const todas = [...activas.carteras, ...finalizadas.carteras]
                const propias = todas.filter((cartera) => cartera.rol === 'Propietario')
                if (vigente) setCarteras(propias)
            }catch{
                if(vigente) setCarteras([])
            }
        }
        cargarCarteras()
        return () => {
            vigente = false
        }
    },[])

    // carga los periodos de la cartera elegida 
    useEffect(() => {
        if(!filtros.carteraId) return 

        let vigente = true 

        listarPeriodos(filtros.carteraId)
        .then((datos)=>{
            if (vigente) setPeriodos(datos)
        })
        .catch(() => {
            if (vigente) setPeriodos([])
        })
    return () => {
        vigente = false 
    }
    }, [filtros.carteraId])

    //revisa si ya hay cartera y periodo para pedir la vista previa 
    const esPeriodoDeCartera = Boolean(idPeriodoDePreset(filtros.preset))
    const periodoListo = esPeriodoDeCartera || (filtros.preset === 'personalizado' ? Boolean(filtros.fechaInicio && filtros.fechaFin) : Boolean (filtros.preset))

    const consultaLista = Boolean(filtros.carteraId) && periodoListo

    // pide la vista previa cuando los filtros ya estan completos 
    useEffect(() => {
        if (!consultaLista) return

        let vigente = true

        obtenerVistaPreviaReporte(construirFiltros(filtros))
        .then((datos) => {
            if(vigente){
                setReporte(datos)
                setError('')
            }
        })
        .catch((fallo) => {
            if(vigente) setError(fallo.message)
        })

    return () => {
        vigente = false 
    }
    }, [filtros, consultaLista])

    // Carteras que se muestran segun el tipo elegido.
    const carterasFiltradas = filtros.tipo ? carteras.filter((cartera) => cartera.tipo === filtros.tipo): carteras

    // Tipos que si existen en las carteras del usuario.
    const tiposDisponibles = ORDEN_TIPOS.filter((tipo) => carteras.some((cartera) => cartera.tipo === tipo))
    
    const opcionesTipo = [
    { valor: '', etiqueta: 'Todos los tipos' },
    ...tiposDisponibles.map((tipo) => ({
        valor: tipo,
        etiqueta: ETIQUETAS_TIPO[tipo],
    })),
    ]

    function cambiarFiltro(campo, valor){
        setReporte(null)
        setError('')

        if (campo === 'carteraId') {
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
            return {
                ...actuales,
                carteraId: valor,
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