export function limpiarMonto(valor) {
  const limpio = valor.replace(/[^0-9.]/g, '')
  const [entero, ...decimales] = limpio.split('.')
  return decimales.length > 0 ? `${entero}.${decimales.join('')}` : entero
}
