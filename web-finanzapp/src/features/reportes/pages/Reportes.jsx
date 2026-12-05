import { Alert, Stack, Box } from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import FiltrosReporte from '../components/FiltrosReporte.jsx'
import useReportes from '../hooks/useReportes.js'
import Cargando from '../../../components/molecules/Cargando.jsx'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import { formatearMonto } from '../../../utils/formato.js'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import { IconoArchivo } from '../../../components/ui/Iconos.jsx'
import GraficaBarras from '../../../components/molecules/GraficaBarras.jsx'
import GraficaDona from '../../../components/molecules/GraficaDona.jsx'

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
        exportando,
        exportar,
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
            exportando={exportando}
            hayDatos={reporte?.hayDatos}
            onExportar={exportar}        
            />

            {error && <Alert severity="error">{error}</Alert>}

            {cargando ? (
                <Cargando variante="detalle" tarjetas={4} />
            ) : reporte?.hayDatos ? (
                <>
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

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' },
                            gap: 3,
                        }}
                    >
                        <GraficaBarras
                            titulo="Ingresos vs egresos"
                            grupos={reporte.graficas.ingresosVsEgresos.map((fila) => ({
                                etiqueta: fila.periodo,
                                valores: {
                                    ingresos: fila.ingresos,
                                    gastos: fila.gastos,
                                },
                            }))}
                            series={[
                                {
                                    clave: 'ingresos',
                                    nombre: 'Ingresos',
                                    color: 'var(--color-primario)',
                                },
                                {
                                    clave: 'gastos',
                                    nombre: 'Gastos',
                                    color: 'var(--color-negativo)',
                                },
                            ]}
                        />

                        <GraficaDona
                            titulo="Gastos por categoría"
                            datos={reporte.graficas.gastosPorCategoria.map((fila) => ({
                                nombre: fila.categoria,
                                total: fila.monto,
                            }))}
                        />
                    </Box>
                </>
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