const formateadorMoneda = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

const formateadorFecha = new Intl.DateTimeFormat('es-MX', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export function formatearMonto(monto) {
  return formateadorMoneda.format(monto)
}

export function formatearFecha(fecha) {
  if (!fecha) return '—'

  if (typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const [anio, mes, dia] = fecha.split('-').map(Number)
    return formateadorFecha.format(new Date(anio, mes - 1, dia))
  }

  return formateadorFecha.format(new Date(fecha))
}
