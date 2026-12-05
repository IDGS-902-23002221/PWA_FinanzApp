import { Box, Divider } from '@mui/material'
import { formatearMonto } from '../../../utils/formato.js'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import Tabla from '../../../components/ui/Tabla.jsx'

export default function ResumenBalance({ balance }) {
  const gastosPorCategoria = (balance.porCategoria ?? []).map((fila) => ({
    clave: fila.categoriaId ?? fila.nombre,
    nombre: fila.nombre,
    total: fila.total,
  }))

  const balancePorParticipante = (balance.porParticipante ?? []).map((fila) => ({
    clave: fila.usuarioId,
    nombre: fila.nombre,
    totalIngresos: fila.totalIngresos,
    totalGastos: fila.totalGastos,
    balance: fila.balance,
  }))

  return (
    <>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TarjetaIndicador
          etiqueta="Presupuesto inicial"
          valor={formatearMonto(balance.presupuestoInicial ?? 0)}
        />
        <TarjetaIndicador
          etiqueta="Ingresos"
          valor={formatearMonto(balance.totalIngresos ?? 0)}
        />
        <TarjetaIndicador
          etiqueta="Gastos"
          valor={formatearMonto(balance.totalGastos ?? 0)}
        />
        <TarjetaIndicador
          etiqueta="Balance"
          valor={formatearMonto(balance.balance ?? 0)}
          destacada
        />
      </Box>

      <Divider />

      <Tabla
        titulo="Gastos por categoría"
        columnas={[
          { clave: 'nombre', titulo: 'Categoría' },
          {
            clave: 'total',
            titulo: 'Total',
            alineacion: 'right',
            formato: formatearMonto,
          },
        ]}
        filas={gastosPorCategoria}
        vacio="Sin gastos registrados."
      />

      <Tabla
        titulo="Balance por participante"
        columnas={[
          { clave: 'nombre', titulo: 'Participante' },
          {
            clave: 'totalIngresos',
            titulo: 'Ingresos',
            alineacion: 'right',
            formato: formatearMonto,
          },
          {
            clave: 'totalGastos',
            titulo: 'Gastos',
            alineacion: 'right',
            formato: formatearMonto,
          },
          {
            clave: 'balance',
            titulo: 'Balance',
            alineacion: 'right',
            formato: formatearMonto,
          },
        ]}
        filas={balancePorParticipante}
        vacio="El desglose por participante se muestra al cerrar la cartera."
      />
    </>
  )
}
