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

function aVistaColaborador(persona) {
  return {
    idUsuario: persona.idUsuario,
    nombre: persona.nombre,
    iniciales: persona.iniciales,
    rol: ROL_EN_PANTALLA[persona.rol] ?? persona.rol,
  }
}

function aVistaDetalle(cartera) {
  return {
    ...aVistaCartera(cartera),
    presupuestoInicial: cartera.presupuestoInicial ?? 0,
    administrador: cartera.administrador ?? '',
    inicialesAdministrador: cartera.inicialesAdministrador ?? '',
    colaboradores: (cartera.colaboradores ?? []).map(aVistaColaborador),
    resumen: cartera.resumen ?? {
      presupuestoInicial: cartera.presupuestoInicial ?? 0,
      totalIngresos: 0,
      totalGastos: 0,
      saldo: 0,
      disponiblePresupuesto: 0,
    },
    resumenPeriodo: cartera.resumenPeriodo ?? null,
    series: cartera.series ?? { ingresosVsEgresos: [], gastosPorCategoria: [] },
    balance: cartera.balance ?? null,
    fechaCierre: cartera.fechaCierre ?? null,
  }
}

export async function obtenerCartera(id, opciones = {}) {
  let periodoId
  let desde
  let hasta
  if (typeof opciones === 'string' || typeof opciones === 'number') {
    periodoId = opciones
  } else {
    ;({ periodoId, desde, hasta } = opciones)
  }
  const params = new URLSearchParams()
  if (periodoId) params.append('periodoId', String(periodoId))
  if (desde) params.append('desde', desde)
  if (hasta) params.append('hasta', hasta)
  const query = params.toString()

  const { data } = await clienteHttp.get(`/carteras/${id}${query ? `?${query}` : ''}`)
  return aVistaDetalle(data)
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

export async function listarPeriodos(idCartera) {
  const { data } = await clienteHttp.get(`/carteras/${idCartera}/periodos`)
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
    // Hogar no maneja presupuesto ni fechas: se limpian con 0 y null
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
