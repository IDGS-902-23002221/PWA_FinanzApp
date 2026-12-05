export function balanceDesdeResumen(cartera) {
  const ingresos = cartera.resumen?.totalIngresos ?? 0
  const gastos = cartera.resumen?.totalGastos ?? 0

  return {
    presupuestoInicial: cartera.presupuestoInicial ?? 0,
    totalIngresos: ingresos,
    totalGastos: gastos,
    balance: ingresos - gastos,
    porCategoria: cartera.series?.gastosPorCategoria ?? [],
    porParticipante: [],
  }
}
