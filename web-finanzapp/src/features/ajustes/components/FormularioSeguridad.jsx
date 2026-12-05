import { useState } from 'react'
import { Alert, Box, Button } from '@mui/material'
import CampoContrasenia from '../../auth/components/CampoContrasenia.jsx'
import { IconoCandado } from '../../../components/ui/Iconos.jsx'
import { CONTRASENIA_VALIDA } from '../../../utils/validaciones.js'
import { cambiarContrasenia } from '../services/ajustesApi.js'
import Tarjeta from './Tarjeta.jsx'

const FORMULARIO_VACIO = { actual: '', nueva: '', confirmar: '' }

function validar({ actual, nueva, confirmar }) {
  const errores = {}

  if (!actual.trim()) errores.actual = 'Ingresa tu contraseña actual.'

  if (!nueva) {
    errores.nueva = 'Ingresa una contraseña nueva.'
  } else if (!CONTRASENIA_VALIDA.test(nueva)) {
    errores.nueva = 'Usa al menos 8 caracteres, una mayúscula y un número.'
  } else if (nueva === actual) {
    errores.nueva = 'La contraseña nueva debe ser distinta a la actual.'
  }

  if (!confirmar) {
    errores.confirmar = 'Confirma tu contraseña nueva.'
  } else if (confirmar !== nueva) {
    errores.confirmar = 'Las contraseñas no coinciden.'
  }

  return errores
}

function FormularioSeguridad() {
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const actualizar = (campo) => (evento) => {
    setAviso(null)
    setErrores((actuales) => ({ ...actuales, [campo]: '' }))
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  async function cambiar(evento) {
    evento.preventDefault()

    const nuevosErrores = validar(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0 || enviando) return

    setEnviando(true)
    setAviso(null)

    try {
      await cambiarContrasenia({
        actual: formulario.actual,
        nueva: formulario.nueva,
      })
      setFormulario(FORMULARIO_VACIO)
      setAviso({
        severidad: 'success',
        texto: 'Contraseña actualizada correctamente.',
      })
    } catch (error) {
      setAviso({ severidad: 'error', texto: error.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Tarjeta
      titulo="Seguridad"
      subtitulo="La contraseña se pide para confirmar que eres tú."
    >
      <Box component="form" noValidate onSubmit={cambiar}>
        <CampoContrasenia
          size="small"
          required
          label="Contraseña actual"
          autoComplete="current-password"
          value={formulario.actual}
          onChange={actualizar('actual')}
          error={Boolean(errores.actual)}
          helperText={errores.actual}
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
            },
            gap: 2,
            mt: 2,
          }}
        >
          <CampoContrasenia
            size="small"
            required
            label="Nueva contraseña"
            autoComplete="new-password"
            value={formulario.nueva}
            onChange={actualizar('nueva')}
            error={Boolean(errores.nueva)}
            helperText={errores.nueva}
          />
          <CampoContrasenia
            size="small"
            required
            label="Confirmar contraseña"
            autoComplete="new-password"
            value={formulario.confirmar}
            onChange={actualizar('confirmar')}
            error={Boolean(errores.confirmar)}
            helperText={errores.confirmar}
          />
        </Box>

        {aviso && (
          <Alert severity={aviso.severidad} sx={{ mt: 2 }}>
            {aviso.texto}
          </Alert>
        )}

        <Button
          type="submit"
          variant="outlined"
          startIcon={<IconoCandado />}
          disabled={enviando}
          sx={{
            mt: 2,
            px: 2,
            fontSize: '0.875rem',
            borderColor: 'var(--color-borde-fuerte)',
          }}
        >
          {enviando ? 'Guardando…' : 'Cambiar contraseña'}
        </Button>
      </Box>
    </Tarjeta>
  )
}

export default FormularioSeguridad
