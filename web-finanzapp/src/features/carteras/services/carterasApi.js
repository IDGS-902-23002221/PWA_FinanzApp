import { clienteHttp } from '../../../clienteHttp.js'

export function listarCarteras() {
  return clienteHttp.get('/carteras')
}