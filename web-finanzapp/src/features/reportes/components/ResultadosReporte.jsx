import { Box } from '@mui/material'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import GraficaBarras from '../../../components/molecules/GraficaBarras.jsx'
import GraficaDona from '../../../components/molecules/GraficaDona.jsx'
import { formatearMonto } from '../../../utils/formato.js'

export default function ResultadosReporte({ reporte }) {
  const { indicadores, graficas } = reporte

  const gruposIngresosGastos = graficas.ingresosVsEgresos.map((fila) => ({
    etiqueta: fila.periodo,
    valores: {
      ingresos: fila.ingresos,
      gastos: fila.gastos,
    },
  }))

  const gastosPorCategoria = graficas.gastosPorCategoria.map((fila) => ({
    nombre: fila.categoria,
    total: fila.monto,
  }))

  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TarjetaIndicador etiqueta="Ingresos" valor={formatearMonto(indicadores.totalIngresos)} />
        <TarjetaIndicador etiqueta="Gastos" valor={formatearMonto(indicadores.totalGastos)} />
        <TarjetaIndicador etiqueta="Ahorro" valor={formatearMonto(indicadores.ahorro)} />
        <TarjetaIndicador etiqueta="Movimientos" valor={indicadores.movimientos} />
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
          grupos={gruposIngresosGastos}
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
        <GraficaDona titulo="Gastos por categoría" datos={gastosPorCategoria} />
      </Box>
    </>
  )
}
