export function hoyISO() {
  const ahora = new Date()
  const local = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function venceHoyOAntes(fecha, hoy) {
  if (!fecha) return true
  return String(fecha).slice(0, 10) <= hoy
}
