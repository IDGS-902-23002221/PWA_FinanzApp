import { Alert, Stack, Typography } from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import FiltrosReporte from '../components/FiltrosReporte.jsx'
import useReportes from '../hooks/useReportes.js'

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

            {cargando && <Typography>Cargando vista previa...</Typography>}

            {!cargando && reporte && (
                <Typography>Vista previa lista.</Typography>
            )}
        </Stack>
    )
}