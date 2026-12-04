import { clienteHttp } from '../../../services/clienteHttp.js'

export function listarCarteras() {
  return clienteHttp.get('/carteras')
}