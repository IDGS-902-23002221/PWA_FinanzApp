import { useState } from 'react'
import { Alert, Button, Typography } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import { formatearMonto } from '../../../utils/formato.js'
import { eliminarTransaccion } from '../services/transaccionesApi.js'

export default function DialogoEliminarTransaccion({ transaccion, onCerrar, onEliminada }) {
  const [error, setError] = useState('')

  const confirmar = async () => {
    setError('')
    try {
      await eliminarTransaccion(transaccion.idTransaccion)
      onEliminada()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo="Eliminar transacción"
      acciones={
        <>
          <Button onClick={onCerrar}>Cancelar</Button>
          <Button color="error" variant="contained" onClick={confirmar}>
            Eliminar
          </Button>
        </>
      }
    >
      <Typography>
        ¿Eliminar “{transaccion.descripcion || 'Sin descripción'}” por{' '}
        {formatearMonto(transaccion.monto)}?
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </DialogoBase>
  )
}
