import { fechasDePreset } from "../../utils/formato.js";

export function idPeriodoDePreset(preset){
    if(!preset || !preset.startsWith('periodo:')) return ''
    return preset.slice('periodo:'.length)
}

// convierte los filtros de la pantalla a lo que espera la API 
export function construirFiltros(filtros){
    const periodoId = idPeriodoDePreset(filtros.preset)

    // si eligio un periodo de la cartera, manda periodoid y no fechas 
    if(periodoId){
        return{ ...filtros, periodoId, fechaInicio: '', fechaFin: ''}
    }

    // si eligio un preset, calcula el rando de fechas  
    const rango = fechasDePreset(filtros.preset)

    return{
        ...filtros,
        periodoId: '',
        fechaInicio: rango ? rango.desde: '',
        fechaFin: rango ? rango.hasta : '',
    }
}