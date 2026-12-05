import PropTypes from 'prop-types'
import { useState } from 'react'
import { Alert, Box, Button, Typography } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import { inactivarCartera } from '../services/carterasApi.js'

DialogoInactivarCartera.propTypes = {
  cartera: PropTypes.object.isRequired,
  onCerrar: PropTypes.func.isRequired,
  onInactivada: PropTypes.func.isRequired,
}

export default function DialogoInactivarCartera({ cartera, onCerrar, onInactivada }) {
  const [error, setError] = useState('')
  const [inactivando, setInactivando] = useState(false)

  const confirmar = async () => {
    setInactivando(true)
    setError('')

    try {
      await inactivarCartera(cartera.id)
      onInactivada()
    } catch (err) {
      setError(err.message)
    } finally {
      setInactivando(false)
    }
  }

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo="Eliminar cartera"
      tituloSx={{ fontWeight: 700 }}
      acciones={
        <>
          <Button onClick={onCerrar} disabled={inactivando}>
            Cancelar
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={confirmar}
            disabled={inactivando}
          >
            {inactivando ? 'Eliminando…' : 'Eliminar cartera'}
          </Button>
        </>
      }
    >
      <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
        Se dará de baja {cartera.nombre} y sus miembros dejarán de verla. El
        historial se conserva.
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
          La baja es lógica: no se borra información físicamente.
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
