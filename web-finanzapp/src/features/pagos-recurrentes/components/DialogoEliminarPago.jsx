import { useState } from 'react'
import { Alert, Box, Button, Typography } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import { eliminarPago } from '../services/pagosApi.js'

export default function DialogoEliminarPago({ pago, onCerrar, onEliminado }) {
  const [error, setError] = useState('')
  const [eliminando, setEliminando] = useState(false)

  const confirmar = async () => {
    setEliminando(true)
    setError('')

    try {
      await eliminarPago(pago.id)
      onEliminado()
    } catch (err) {
      setError(err.message)
    } finally {
      setEliminando(false)
    }
  }

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo="Eliminar pago recurrente"
      tituloSx={{ fontWeight: 700 }}
      acciones={
        <>
          <Button onClick={onCerrar} disabled={eliminando}>
            Cancelar
          </Button>
          <Button color="error" variant="contained" onClick={confirmar} disabled={eliminando}>
            {eliminando ? 'Eliminando…' : 'Eliminar pago'}
          </Button>
        </>
      }
    >
      <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
        Se cancelará la regla “{pago.nombre}”. Dejará de generar recordatorios y las
        transacciones ya registradas se conservan.
      </Typography>

      <Box
        sx={{
          mt: 2,
          p: 1.5,
          borderLeft: '3px solid var(--color-alerta)',
          backgroundColor: 'var(--color-superficie-suave)',
          borderRadius: 'var(--radio-sm)',
        }}
      >
        <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-alerta)' }}>
          La baja es lógica: no se borra el historial.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </DialogoBase>
  )
}
