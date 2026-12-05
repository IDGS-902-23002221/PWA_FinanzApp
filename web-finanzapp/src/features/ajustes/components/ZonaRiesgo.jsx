import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'
import CampoContrasenia from '../../auth/components/CampoContrasenia.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import { ROLES } from '../../../utils/constants.js'
import { desactivarCuenta } from '../services/ajustesApi.js'
import Tarjeta from './Tarjeta.jsx'

function ZonaRiesgo() {
  const { usuario, cerrarSesion } = useAuth()
  const navegar = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [contrasenia, setContrasenia] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  function abrir() {
    setContrasenia('')
    setError('')
    setAbierto(true)
  }

  function cancelar() {
    if (enviando) return
    setAbierto(false)
    setContrasenia('')
    setError('')
  }

  async function confirmar() {
    if (!contrasenia) {
      setError('Ingresa tu contraseña para confirmar.')
      return
    }

    setEnviando(true)
    setError('')

    try {
      await desactivarCuenta(contrasenia)
      await cerrarSesion()
      navegar('/login', { replace: true })
    } catch (errorDesactivacion) {
      setError(errorDesactivacion.message)
    } finally {
      setEnviando(false)
    }
  }

  if (usuario?.rol !== ROLES.CLIENTE) return null

  return (
    <Tarjeta
      titulo="Zona de riesgo"
      subtitulo="Revisa el efecto sobre tu cuenta y las carteras de las que eres propietario."
    >
      <Box
        sx={{
          borderLeft: '3px solid var(--color-error)',
          backgroundColor: 'var(--color-peligro-fondo)',
          borderRadius: 'var(--radio-sm)',
          p: 1.5,
        }}
      >
        <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-error)' }}>
          Al desactivar tu cuenta, tus carteras propias se inactivan y tus
          colaboradores perderán el acceso. Tus transacciones se conservan.
        </Typography>
      </Box>

      <Button
        variant="outlined"
        color="warning"
        onClick={abrir}
        sx={{ mt: 2, px: 2, fontSize: '0.875rem' }}
      >
        Desactivar cuenta
      </Button>

      <Dialog open={abierto} onClose={cancelar} maxWidth="xs" fullWidth>
        <DialogTitle>¿Desactivar tu cuenta?</DialogTitle>
        <DialogContent>
          <Typography
            sx={{
              fontSize: '0.875rem',
              color: 'var(--color-texto-secundario)',
            }}
          >
            Cerraremos tu sesión y ya no podrás iniciar sesión hasta reactivar
            la cuenta. No se borrarán tus registros.
          </Typography>
          <Box sx={{ mt: 2 }}>
            <CampoContrasenia
              size="small"
              required
              label="Contraseña actual"
              autoComplete="current-password"
              value={contrasenia}
              onChange={(evento) => {
                setContrasenia(evento.target.value)
                setError('')
              }}
              error={Boolean(error)}
              helperText={error}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelar} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            onClick={confirmar}
            variant="contained"
            color="warning"
            disabled={enviando}
          >
            {enviando ? 'Procesando…' : 'Desactivar cuenta'}
          </Button>
        </DialogActions>
      </Dialog>
    </Tarjeta>
  )
}

export default ZonaRiesgo
