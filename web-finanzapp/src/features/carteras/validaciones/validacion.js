import { admitePeriodo } from '../services/carterasApi.js'
export const CATEGORIAS_CARTERA = ['Hogar', 'Viaje', 'Evento', 'Otro']
export function valoresInicialesCartera(cartera) {
  if (!cartera) {
    return {
      nombre: '',
      descripcion: '',
      categoria: '',
      presupuesto: '',
      fechaInicio: '',
      fechaFin: '',
    }
  }

  return {
    nombre: cartera.nombre ?? '',
    descripcion: cartera.descripcion ?? '',
    categoria: cartera.categoria ?? '',
    presupuesto:
      cartera.presupuestoInicial != null ? String(cartera.presupuestoInicial) : '',
    fechaInicio: cartera.fechaInicio ?? '',
    fechaFin: cartera.fechaFin ?? '',
  }
}

export function validarCartera({ nombre, categoria, presupuesto, fechaInicio, fechaFin }) {
  const errores = {}
  const nombreLimpio = nombre.trim()

  if (!nombreLimpio) {
    errores.nombre = 'Escribe el nombre de la cartera.'
  } else if (nombreLimpio.length > 100) {
    errores.nombre = 'El nombre admite máximo 100 caracteres.'
  }

  if (!categoria) errores.categoria = 'Elige una categoría.'
  if (!admitePeriodo(categoria)) return errores

  if (presupuesto !== '' && Number.isNaN(Number(presupuesto))) {
    errores.presupuesto = 'El presupuesto debe ser un número.'
    return errores
  }

  if (presupuesto !== '' && Number(presupuesto) < 0) {
    errores.presupuesto = 'El presupuesto no puede ser negativo.'
  }

  if (fechaInicio && fechaFin && fechaFin < fechaInicio) {
    errores.fechaFin = 'La fecha fin no puede ser anterior a la fecha inicio.'
  }

  return errores
}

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

export function limpiarMonto(valor) {
  const limpio = valor.replace(/[^0-9.]/g, '')
  const [entero, ...decimales] = limpio.split('.')
  return decimales.length > 0 ? `${entero}.${decimales.join('')}` : entero
}
