import { fechasDePreset } from '../../../utils/formato.js'

export function idPeriodoDePreset(preset) {
    if (!preset) {
        return ''
    }
    if (!preset.startsWith('periodo:')) {
        return ''
    }
    return preset.slice('periodo:'.length)
}

// convierte los filtros de la pantalla a lo que espera la API 
export function construirFiltros(filtros){
    const periodoId = idPeriodoDePreset(filtros.preset)

    // si eligio un periodo de la cartera, manda periodoid y no fechas 
    if(periodoId){
        return {
            tipo: filtros.tipo,
            carteraId: filtros.carteraId,
            preset: filtros.preset,
            periodoId,
            fechaInicio: '',
            fechaFin: '',
        }
    }

    // si eligio un preset, calcula el rando de fechas  
    const rango = fechasDePreset(filtros.preset)
    let fechaInicio = ''
    let fechaFin = ''

    if (rango) {
        fechaInicio = rango.desde
        fechaFin = rango.hasta
    }

    return{
        tipo: filtros.tipo,
        carteraId: filtros.carteraId,
        preset: filtros.preset,
        periodoId: '',
        fechaInicio,
        fechaFin,
    }
}
