import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import FormularioTicket from './FormularioTicket.jsx'

// dialogo para crear un reporte
export default function DialogoNuevoTicket({ abierto, alCerrar, alCrear }) {
  return (
    <DialogoBase
      abierto={abierto}
      onCerrar={alCerrar}
      titulo="Nuevo reporte"
      maxWidth="sm"
      dividers
    >
      <FormularioTicket alCrear={alCrear} />
    </DialogoBase>
  )
}