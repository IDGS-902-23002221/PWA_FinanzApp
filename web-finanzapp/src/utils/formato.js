// Formateo de montos (MXN) bajo la configuración es-MX.

const formateadorMoneda = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

export function formatearMonto(monto) {
  return formateadorMoneda.format(monto)
}
