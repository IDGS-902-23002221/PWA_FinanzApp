import { useState } from 'react'
import { finalizarCartera } from '../services/balanceApi.js'
import { balanceDesdeResumen } from '../utils/balance.js'

export default function useCierreBalance(cartera, id, recargar) {
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false)
  const [cerrando, setCerrando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [balance, setBalance] = useState(cartera.balance ?? null)

  const estaFinalizada = cartera.estatus === 'Finalizada'
  let balanceVisible = balance ?? cartera.balance

  if (!balanceVisible && estaFinalizada) {
    balanceVisible = balanceDesdeResumen(cartera)
  }

  const abrirConfirmacion = () => setConfirmacionAbierta(true)
  const cerrarConfirmacion = () => setConfirmacionAbierta(false)

  const cerrarCartera = async () => {
    setCerrando(true)
    setError('')

    try {
      const resultado = await finalizarCartera(id)
      setBalance(resultado.balance)

      let nuevoMensaje = 'Cartera finalizada.'
      if (resultado.cartera) {
        nuevoMensaje = 'Cartera finalizada correctamente.'
      }

      setMensaje(nuevoMensaje)
      cerrarConfirmacion()
      recargar()
    } catch (err) {
      setError(err.message)
    } finally {
      setCerrando(false)
    }
  }

  return {
    balanceVisible,
    confirmacionAbierta,
    cerrando,
    error,
    mensaje,
    abrirConfirmacion,
    cerrarConfirmacion,
    cerrarCartera,
  }
}
