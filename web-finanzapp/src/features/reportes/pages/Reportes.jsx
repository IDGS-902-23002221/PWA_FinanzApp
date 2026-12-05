import { Alert, Stack, Box } from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import FiltrosReporte from '../components/FiltrosReporte.jsx'
import useReportes from '../hooks/useReportes.js'
import Cargando from '../../../components/molecules/Cargando.jsx'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import { formatearMonto } from '../../../utils/formato.js'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import { IconoArchivo } from '../../../components/ui/Iconos.jsx'

export default function Reportes(){
    const {
        carterasFiltradas,
        periodos,
        filtros,
        reporte,
        error,
        cargando,
        opcionesTipo,
        cambiarFiltro,
    } = useReportes()

    return(
        <Stack spacing={3} >
            <EncabezadoPagina
                titulo="Reportes"
                descripcion="Elige tipo, cartera y periodo; revisa la vista previa y descarga en CSV o PDF."
            />

            <FiltrosReporte
            filtros={filtros}
            opcionesTipo={opcionesTipo}
            carterasFiltradas={carterasFiltradas}
            periodos={periodos}
            onChange={cambiarFiltro}
            />

            {error && <Alert severity="error">{error}</Alert>}

            {cargando ? (
                <Cargando variante="detalle" tarjetas={4} />
            ) : reporte?.hayDatos ? (
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <TarjetaIndicador
                        etiqueta="Ingresos"
                        valor={formatearMonto(reporte.indicadores.totalIngresos)}
                    />
                    <TarjetaIndicador
                        etiqueta="Gastos"
                        valor={formatearMonto(reporte.indicadores.totalGastos)}
                    />
                    <TarjetaIndicador
                        etiqueta="Ahorro"
                        valor={formatearMonto(reporte.indicadores.ahorro)}
                    />
                    <TarjetaIndicador
                        etiqueta="Movimientos"
                        valor={reporte.indicadores.movimientos}
                    />
                </Box>
            ) : reporte ? (
                <EstadoVacio
                    Icono={IconoArchivo}
                    titulo="No hay datos en ese periodo"
                    descripcion="Prueba con otro periodo u otra cartera."
                />
            ) : null}
        </Stack>
    )
}