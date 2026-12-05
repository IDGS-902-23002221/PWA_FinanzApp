import { Box, ListSubheader, MenuItem, Stack } from '@mui/material'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { PRESETS } from '../constantes.js'
import { formatearFecha } from '../../../utils/formato.js'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'

export default function FiltrosReporte({
    filtros,
    opcionesTipo,
    carterasFiltradas,
    periodos,
    onChange,
    exportando,
    hayDatos,
    onExportar,
}){
    // Mensaje de ayuda del periodo.
    let ayudaPeriodo = 'Primero elige una cartera.'

    if (filtros.carteraId) {
        ayudaPeriodo = filtros.preset ? undefined : 'Elige un periodo.'
    }

    // Mensaje de ayuda de la cartera.
    const ayudaCartera = carterasFiltradas.length === 0 ? 'No hay carteras de este tipo.' : 'El reporte es de una sola cartera.'

    return(
        <Tarjeta sx={{ p: 2.5}}>
            <Box
                sx={{
            display: 'grid',
            gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 2,
            }}
            >
                <CampoTexto
                select
                size="small"
                label="Tipo"
                value={filtros.tipo}
                onChange={(evento) => onChange('tipo', evento.target.value)}
                >
                    {opcionesTipo.map((opcion) => (
                        <MenuItem key={opcion.valor || 'todos'} value={opcion.valor}>
                            {opcion.etiqueta}
                        </MenuItem>
                    ))}
                </CampoTexto>

                <CampoTexto
                select
                size="small"
                label="Cartera"
                value={filtros.carteraId}
                onChange={(evento) => onChange('carteraId', evento.target.value)}
                helperText={ayudaCartera}
                >
                    {carterasFiltradas.map((cartera) => (
                        <MenuItem key={cartera.id} value={String(cartera.id)}>
                        {cartera.nombre}
                        </MenuItem>
                    ))}                    
                </CampoTexto>
                
                <CampoTexto
                select
                size="small"
                label="Periodo"
                value={filtros.preset}
                onChange={(evento) => onChange('preset', evento.target.value)}
                disabled={!filtros.carteraId}
                helperText={ayudaPeriodo}
                >
                    {periodos.length > 0 &&(
                        <ListSubheader> Periodos de la cartera</ListSubheader>
                    )}

                    {periodos.map((periodo) => (
                        <MenuItem
                        key={periodo.idPeriodo}
                        value={`periodo:${periodo.idPeriodo}`}
                        >
                            {periodo.nombre} ({formatearFecha(periodo.fechaInicio)} –{' '}
                            {formatearFecha(periodo.fechaFin)})
                        </MenuItem>
                    ))}
                    {periodos.length > 0 && <ListSubheader> Otros rangos</ListSubheader>}

                    {PRESETS.map((preset) => (
                         <MenuItem key={preset.valor} value={preset.valor}>
                            {preset.etiqueta}
                         </MenuItem>
                    ))}
                </CampoTexto>

                {/* fechas personalizadas  */}
                {filtros.preset === 'personalizado' &&(
                    <>
                        <CampoTexto
                        size="small"
                        label="Desde"
                        type="date"
                        value={filtros.fechaInicio}
                        onChange={(evento) => onChange('fechaInicio', evento.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                        />

                        <CampoTexto
                        size="small"
                        label="Hasta"
                        type="date"
                        value={filtros.fechaFin}
                        onChange={(evento) => onChange('fechaFin', evento.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                        />                 
                    </>
                )}
            </Box>
            <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ mt: 2, flexWrap: 'wrap' }}
            >
                <BotonAccion
                    variant="outlined"
                    disabled={!hayDatos || Boolean(exportando)}
                    cargando={exportando === 'CSV'}
                    textoCargando="Generando..."
                    onClick={() => onExportar('CSV')}
                >
                    Exportar CSV
                </BotonAccion>

                <BotonAccion
                    variant="outlined"
                    disabled={!hayDatos || Boolean(exportando)}
                    cargando={exportando === 'PDF'}
                    textoCargando="Generando..."
                    onClick={() => onExportar('PDF')}
                >
                    Exportar PDF
                </BotonAccion>
            </Stack>
        </Tarjeta>
    )
}