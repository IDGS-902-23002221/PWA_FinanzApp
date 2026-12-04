import { Alert, Box, Link, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import AuthHeader from './AuthHeader.jsx'
import CampoContrasenia from './CampoContrasenia.jsx'
import { IconoFlechaDerecha } from './IconosAuth.jsx'

export default function FormularioLogin({
  correo,
  contrasenia,
  errores,
  error,
  mensaje,
  cargando,
  onCorreo,
  onContrasenia,
  onEnviar,
}) {
  return (
    <>
      <AuthHeader
        titulo="Inicia sesión"
        descripcion="Accede al panel web para consultar tus carteras, estadísticas y balances."
      />

      {mensaje && <Alert severity="success" sx={{ mt: 3 }}>{mensaje}</Alert>}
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
            error={Boolean(errores.correo)}
            helperText={errores.correo}
          />

          <CampoContrasenia
            required
            label="Contraseña"
            autoComplete="current-password"
            value={contrasenia}
            onChange={(evento) => onContrasenia(evento.target.value)}
            error={Boolean(errores.contrasenia)}
            helperText={errores.contrasenia}
          />
        </Stack>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            mt: 1,
            '@media (max-width: 460px)': { justifyContent: 'center' },
          }}
        >
          <Link component={RouterLink} to="/recuperar" sx={{ fontSize: '0.875rem' }}>
            ¿Olvidaste tu contraseña?
          </Link>
          <Link component={RouterLink} to="/reactivar" sx={{ fontSize: '0.875rem' }}>
            ¿Desactivaste tu cuenta?
          </Link>
        </Box>

        <BotonAccion
          type="submit"
          variant="contained"
          fullWidth
          cargando={cargando}
          textoCargando="Iniciando sesión…"
          endIcon={<IconoFlechaDerecha />}
          sx={{ mt: 3 }}
        >
          Iniciar sesión
        </BotonAccion>
      </Box>

      <Typography
        sx={{ mt: 4, textAlign: 'center', color: 'var(--color-texto-secundario)' }}
      >
        ¿Aún no tienes cuenta?{' '}
        <Link component={RouterLink} to="/registro">
          Regístrate gratis
        </Link>
      </Typography>
    </>
  )
}
