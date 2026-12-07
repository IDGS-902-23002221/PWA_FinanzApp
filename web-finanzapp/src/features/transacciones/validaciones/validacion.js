export function validarTransaccion({ tipo, monto, fecha, categoriaId }) {
  const errores = {}
  const valor = Number(monto)

  if (!monto || Number.isNaN(valor) || valor <= 0) {
    errores.monto = 'Escribe un monto mayor a 0.'
  }
  if (!fecha) errores.fecha = 'Elige la fecha del movimiento.'
  if (tipo === 'GASTO' && !categoriaId) {
    errores.categoriaId = 'Elige una categoría para el gasto.'
  }

  return errores
}
