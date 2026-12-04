import { Alert, Box, Link, Stack } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import AuthHeader from './AuthHeader.jsx'
import { IconoFlechaDerecha } from './IconosAuth.jsx'

export default function FormularioRecuperarContrasenia({
  correo,
  errorCorreo,
  error,
  cargando,
  onCorreo,
  onEnviar,
}) {
  return (
    <>
      <AuthHeader
        titulo="Recupera tu cuenta"
        descripcion="Ingresa el correo asociado a tu cuenta y te enviaremos un código para restablecer tu contraseña."
      />
      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

      <Box component="form" noValidate onSubmit={onEnviar} sx={{ mt: 4 }}>
        <Stack spacing={2.5}>
          <CampoTexto
            required
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={correo}
            onChange={(evento) => onCorreo(evento.target.value)}
            error={Boolean(errorCorreo)}
            helperText={errorCorreo}
          />
        </Stack>

        <BotonAccion
          type="submit"
          fullWidth
          cargando={cargando}
          textoCargando="Enviando código…"
          endIcon={<IconoFlechaDerecha />}
          sx={{ mt: 3 }}
        >
          Enviar código
        </BotonAccion>
      </Box>

      {correo.trim() && (
        <Link
          component={RouterLink}
          to="/restablecer"
          state={{ correo: correo.trim().toLowerCase() }}
          sx={{ display: 'block', mt: 2, textAlign: 'center', fontSize: '0.875rem' }}
        >
          Ya tengo un código
        </Link>
      )}
    </>
  )
}