import { clienteHttp } from '../../../services/clienteHttp.js'
import { formatearFecha } from '../../../utils/formato.js'

const CATEGORIA_POR_TIPO = {
  HOGAR: 'Hogar',
  VIAJE: 'Viaje',
  EVENTO: 'Evento',
  OTRO: 'Otro',
}

const TIPO_POR_CATEGORIA = {
  Hogar: 'HOGAR',
  Viaje: 'VIAJE',
  Evento: 'EVENTO',
  Otro: 'OTRO',
}

const ESTATUS_POR_ESTADO = {
  ACTIVA: 'Activa',
  ARCHIVADA: 'Archivada',
  FINALIZADA: 'Finalizada',
}

const ROL_EN_PANTALLA = {
  PROPIETARIO: 'Propietario',
  COLABORADOR: 'Colaborador',
}
function aVistaCartera(cartera) {
  const { fechaInicio, fechaFin } = cartera

  return {
    id: cartera.id,
    nombre: cartera.nombre,
    tipo: cartera.tipo,
    categoria: CATEGORIA_POR_TIPO[cartera.tipo],
    estatus: ESTATUS_POR_ESTADO[cartera.estado],
    rol: ROL_EN_PANTALLA[cartera.rol],
    descripcion: cartera.descripcion ?? '',
    presupuestoInicial: cartera.presupuestoInicial ?? 0,
    fechaInicio: cartera.fechaInicio ?? '',
    fechaFin: cartera.fechaFin ?? '',
    periodo:
      fechaInicio && fechaFin
        ? `${formatearFecha(fechaInicio)} → ${formatearFecha(fechaFin)}`
        : undefined,
  }
}

export async function filtrarCarteras(filtros = {}) {
  const params = new URLSearchParams()
  const { estado, tipo, rol, busqueda } = filtros

  if (estado) params.append('estado', estado)
  if (tipo) params.append('tipo', tipo)
  if (rol) params.append('rol', rol)
  if (busqueda) params.append('busqueda', busqueda)

  const query = params.toString()
  const { data, totales } = await clienteHttp.get(
    `/carteras${query ? `?${query}` : ''}`,
  )
  return { carteras: data.map(aVistaCartera), totales }
}

export function admitePeriodo(categoria) {
  return categoria !== 'Hogar'
}

export async function crearCartera({
  nombre,
  categoria,
  descripcion,
  presupuesto,
  fechaInicio,
  fechaFin,
}) {
  const conPeriodo = admitePeriodo(categoria)

  const { data } = await clienteHttp.post('/carteras', {
    nombre: nombre.trim(),
    tipo: TIPO_POR_CATEGORIA[categoria],
    descripcion: descripcion.trim() || undefined,
    presupuestoInicial:
      conPeriodo && presupuesto !== '' ? Number(presupuesto) : undefined,
    fechaInicio: conPeriodo && fechaInicio ? fechaInicio : undefined,
    fechaFin: conPeriodo && fechaFin ? fechaFin : undefined,
  })

  return data
}

export async function editarCartera(
  idCartera,
  { nombre, categoria, descripcion, presupuesto, fechaInicio, fechaFin },
) {
  const conPeriodo = admitePeriodo(categoria)
  const { data } = await clienteHttp.put(`/carteras/${idCartera}`, {
    nombre: nombre.trim(),
    descripcion: descripcion.trim(),
    presupuestoInicial: conPeriodo ? Number(presupuesto || 0) : 0,
    fechaInicio: conPeriodo ? fechaInicio || null : null,
    fechaFin: conPeriodo ? fechaFin || null : null,
  })

  return data
}
export async function inactivarCartera(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/inactivar`, {})
  return data
}
