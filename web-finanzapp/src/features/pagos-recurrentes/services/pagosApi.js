import { clienteHttp } from '../../../services/clienteHttp.js'

const FRECUENCIA_TEXTO = {
  DIARIO: 'Diario',
  SEMANAL: 'Semanal',
  QUINCENAL: 'Quincenal',
  MENSUAL: 'Mensual',
  ANUAL: 'Anual',
}

const ESTADO_TEXTO = {
  ACTIVO: 'Pendiente',
  PAUSADO: 'Pausado',
  CANCELADO: 'Cancelado',
}

function aVistaPago(pago) {
  return {
    id: pago.idPagoRecurrente,
    carteraId: pago.carteraId,
    categoriaId: pago.categoriaId,
    nombre: pago.nombre,
    monto: pago.monto ?? 0,
    frecuenciaValor: pago.frecuencia,
    frecuencia: FRECUENCIA_TEXTO[pago.frecuencia] ?? pago.frecuencia,
    fechaInicio: pago.fechaInicio ? String(pago.fechaInicio).slice(0, 10) : '',
    proximaEjecucion: pago.proximaEjecucion
      ? String(pago.proximaEjecucion).slice(0, 10)
      : '',
    ultimaEjecucion: pago.ultimaEjecucion ?? null,
    estado: ESTADO_TEXTO[pago.estado] ?? pago.estado,
  }
}

export async function listarPagos(idCartera) {
  const params = new URLSearchParams({
    carteraId: String(idCartera),
    porPagina: '100',
  })
  const { data } = await clienteHttp.get(`/pagos-recurrentes?${params}`)
  return {
    pagos: (data?.pagos ?? []).map(aVistaPago),
    paginacion: data?.paginacion ?? null,
  }
}
export async function crearPago({
  carteraId,
  nombre,
  monto,
  frecuencia,
  fechaCorte,
  categoriaId,
}) {
  const { data } = await clienteHttp.post('/pagos-recurrentes', {
    carteraId: Number(carteraId),
    nombre: nombre.trim(),
    monto: Number(monto),
    frecuencia,
    fechaInicio: fechaCorte,
    categoriaId: categoriaId ? Number(categoriaId) : undefined,
  })
  return data?.pago ? aVistaPago(data.pago) : null
}

export async function editarPago(
  idPago,
  { nombre, monto, frecuencia, fechaCorte, categoriaId },
) {
  const { data } = await clienteHttp.put(`/pagos-recurrentes/${idPago}`, {
    nombre: nombre.trim(),
    monto: Number(monto),
    frecuencia,
    fechaInicio: fechaCorte,
    categoriaId: categoriaId ? Number(categoriaId) : null,
  })
  return data?.pago ? aVistaPago(data.pago) : null
}
export async function eliminarPago(idPago) {
  const { data } = await clienteHttp.delete(`/pagos-recurrentes/${idPago}`)
  return data?.pago ? aVistaPago(data.pago) : null
}

export async function marcarPagoHecho(idPago, fechaProgramada) {
  const { data } = await clienteHttp.post(
    `/pagos-recurrentes/${idPago}/hecho`,
    fechaProgramada ? { fechaProgramada } : {},
  )
  return data
}
