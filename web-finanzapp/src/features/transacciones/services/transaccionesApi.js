import { clienteHttp } from '../../../services/clienteHttp.js'

function prepararDatosTransaccion(transaccion) {
  const tipo = transaccion.tipo
  const monto = transaccion.monto
  const fecha = transaccion.fecha
  const categoriaId = transaccion.categoriaId
  const metodoPago = transaccion.metodoPago
  const descripcion = transaccion.descripcion
  let metodoPagoPreparado
  let descripcionPreparada

  if (metodoPago) {
    metodoPagoPreparado = metodoPago
  }

  if (descripcion) {
    const descripcionRecortada = descripcion.trim()
    if (descripcionRecortada) {
      descripcionPreparada = descripcionRecortada
    }
  }

  const datos = {
    tipo,
    monto: Number(monto),
    fecha,
    metodoPago: metodoPagoPreparado,
    descripcion: descripcionPreparada,
  }
  if (tipo === 'GASTO') {
    datos.categoriaId = Number(categoriaId)
  }

  return datos
}

export async function listarTransacciones(
  idCartera,
  { pagina = 1, porPagina = 20, periodoId } = {},
) {
  const query = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })

  if (periodoId) {
    query.append('periodoId', String(periodoId))
  }

  const { data } = await clienteHttp.get(
    `/carteras/${idCartera}/transacciones?${query}`,
  )

  return data
}

export async function crearTransaccion(idCartera, transaccion) {
  const datos = prepararDatosTransaccion(transaccion)
  const ruta = `/carteras/${idCartera}/transacciones`
  const { data } = await clienteHttp.post(ruta, datos)

  return data
}

export async function actualizarTransaccion(idTransaccion, transaccion) {
  const datos = prepararDatosTransaccion(transaccion)
  const ruta = `/transacciones/${idTransaccion}`
  const { data } = await clienteHttp.put(ruta, datos)

  return data
}

export async function eliminarTransaccion(idTransaccion) {
  const ruta = `/transacciones/${idTransaccion}`
  const { data } = await clienteHttp.delete(ruta)

  return data
}
