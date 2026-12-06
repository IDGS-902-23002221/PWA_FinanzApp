import { clienteHttp } from '../../../services/clienteHttp.js'

// El comprobante exige JWT: se pide como blob y se abre en otra pestaña.
export async function verComprobante(ruta) {
  const blob = await clienteHttp.blob(ruta)
  const enlace = URL.createObjectURL(blob)
  window.open(enlace, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(enlace), 60_000)
}
