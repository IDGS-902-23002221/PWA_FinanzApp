import PropTypes from 'prop-types'
import { Box } from '@mui/material'
import BarraPresupuesto from '../../../components/molecules/BarraPresupuesto.jsx'
import GraficaBarras from '../../../components/molecules/GraficaBarras.jsx'
import GraficaDona from '../../../components/molecules/GraficaDona.jsx'

GraficasResumenCartera.propTypes = {
  esHogar: PropTypes.bool.isRequired,
  series: PropTypes.shape({
    ingresosVsEgresos: PropTypes.array.isRequired,
    gastosPorCategoria: PropTypes.array.isRequired,
  }).isRequired,
  presupuestoInicial: PropTypes.number,
  gastos: PropTypes.number,
}

export default function GraficasResumenCartera({ esHogar, series, presupuestoInicial, gastos }) {
  const gruposBarras = series.ingresosVsEgresos.slice(-6).map((fila) => ({
    etiqueta: fila.nombre,
    valores: { gastos: fila.gastos, ingresos: fila.ingresos },
  }))

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: esHogar ? '1.6fr 1fr' : '1fr 1fr' },
        gap: 2.5,
      }}
    >
      {esHogar ? (
        <GraficaBarras
          titulo="Últimos 6 meses"
          grupos={gruposBarras}
          series={[
            { clave: 'gastos', nombre: 'Gastos por mes', color: 'var(--color-negativo)' },
            { clave: 'ingresos', nombre: 'Ingresos', color: 'var(--color-primario)' },
          ]}
        />
      ) : (
        <BarraPresupuesto presupuesto={presupuestoInicial} gastado={gastos} />
      )}
      <GraficaDona titulo="Gasto por categoría" datos={series.gastosPorCategoria} />
    </Box>
  )
}
