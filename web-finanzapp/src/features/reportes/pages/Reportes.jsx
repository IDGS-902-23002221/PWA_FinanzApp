import { Alert, Stack } from '@mui/material'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import { IconoArchivo } from '../../../components/ui/Iconos.jsx'
import FiltrosReporte from '../components/FiltrosReporte.jsx'
import ResultadosReporte from '../components/ResultadosReporte.jsx'
import useReportes from '../hooks/useReportes.js'

export default function Reportes() {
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

  return (
    <Stack spacing={3}>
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

      {cargando && <Cargando variante="detalle" tarjetas={4} />}

      {!cargando && reporte?.hayDatos && <ResultadosReporte reporte={reporte} />}

      {!cargando && reporte && !reporte.hayDatos && (
        <EstadoVacio
          Icono={IconoArchivo}
          titulo="No hay datos en ese periodo"
          descripcion="Prueba con otro periodo u otra cartera."
        />
      )}
    </Stack>
  )
}
