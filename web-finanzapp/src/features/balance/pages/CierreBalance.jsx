import { useOutletContext } from 'react-router-dom'
import { Alert, Stack } from '@mui/material'
import DialogoConfirmarCierre from '../components/DialogoConfirmarCierre.jsx'
import PanelCerrarCartera from '../components/PanelCerrarCartera.jsx'
import ResumenBalance from '../components/ResumenBalance.jsx'
import useCierreBalance from '../hooks/useCierreBalance.js'

const TIPOS_CERRABLES = ['Viaje', 'Evento']

function CierreBalance() {
  const { cartera, id, recargar } = useOutletContext()
  const esCerrable = TIPOS_CERRABLES.includes(cartera.categoria)
  const esPropietario = cartera.rol === 'Propietario'
  const estaFinalizada = cartera.estatus === 'Finalizada'
  const {balanceVisible,confirmacionAbierta, cerrando, error, mensaje, abrirConfirmacion, cerrarConfirmacion, cerrarCartera, } = useCierreBalance(cartera, id, recargar)

  if (!esCerrable) {
    return (
      <Alert severity="info">
        Cierre y balance solo está disponible para carteras de tipo Viaje o
        Evento.
      </Alert>
    )
  }

  return (
    <Stack spacing={3}>
      {mensaje && <Alert severity="success">{mensaje}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      {estaFinalizada && (
        <Alert severity="info">
          La cartera está finalizada. Solo puedes consultar el detalle y el
          balance.
        </Alert>
      )}

      {!estaFinalizada && !esPropietario && (
        <Alert severity="info">Solo el propietario puede cerrar la cartera.</Alert>
      )}

      {!estaFinalizada && esPropietario && (
        <PanelCerrarCartera onCerrar={abrirConfirmacion} />
      )}

      {balanceVisible && <ResumenBalance balance={balanceVisible} />}

      <DialogoConfirmarCierre
        abierto={confirmacionAbierta}
        cerrando={cerrando}
        onCerrar={cerrarConfirmacion}
        onConfirmar={cerrarCartera}
      />
    </Stack>
  )
}
export default CierreBalance