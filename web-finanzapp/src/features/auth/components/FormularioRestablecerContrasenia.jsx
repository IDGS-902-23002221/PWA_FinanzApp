import { Alert, Box, Link, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import AuthHeader from './AuthHeader.jsx'
import CampoContrasenia from './CampoContrasenia.jsx'
import { IconoFlechaDerecha } from './IconosAuth.jsx'

export default function FormularioRestablecerContrasenia({
  correo,
  paso,
  codigo,
  contrasenia,
  confirmacion,
  errores,
  error,
  mensaje,
  cargando,
  onCodigo,
  onContrasenia,
  onConfirmacion,
  onVerificar,
  onRestablecer,
  onVolverCodigo,
}) {
  if (!correo) {
    return (
      <>
        <AuthHeader
          titulo="Verifica tu código"
          descripcion="Para continuar, vuelve a recuperación e ingresa el correo asociado al código."
        />
        <Alert severity="info" sx={{ mt: 3 }}>
          Después podrás ingresar solo el código de recuperación.
        </Alert>
        <Link
          component={RouterLink}
          to="/recuperar"
          sx={{ display: 'block', mt: 3, textAlign: 'center' }}
        >
          Volver a recuperación
        </Link>
      </>
    )
  }

  const verificandoCodigo = paso === 'codigo'

  return (
    <>
      <AuthHeader
        titulo={verificandoCodigo ? 'Verifica tu código' : 'Crea una contraseña nueva'}
        descripcion={
          verificandoCodigo
            ? 'Ingresa el código de recuperación que recibiste por correo.'
            : 'El código es válido. Ahora define tu nueva contraseña.'
        }
      />
      {mensaje && <Alert severity="success" sx={{ mt: 3 }}>{mensaje}</Alert>}
      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

      <Box
        component="form"
        noValidate
        onSubmit={verificandoCodigo ? onVerificar : onRestablecer}
        sx={{ mt: 3 }}
      >
        {verificandoCodigo ? (
          <Stack spacing={2.5}>
            <CampoTexto
              required
              label="Código de recuperación"
              autoComplete="one-time-code"
              value={codigo}
              onChange={(evento) => onCodigo(evento.target.value)}
              error={Boolean(errores.codigo)}
              helperText={errores.codigo}
            />
          </Stack>
        ) : (
          <Stack spacing={2.5}>
            <CampoContrasenia
              required
              label="Contraseña nueva"
              autoComplete="new-password"
              value={contrasenia}
              onChange={(evento) => onContrasenia(evento.target.value)}
              error={Boolean(errores.contrasenia)}
              helperText={
                errores.contrasenia ||
                'Mínimo 8 caracteres, una mayúscula y un número.'
              }
            />
            <CampoContrasenia
              required
              label="Confirmar contraseña nueva"
              autoComplete="new-password"
              value={confirmacion}
              onChange={(evento) => onConfirmacion(evento.target.value)}
              error={Boolean(errores.confirmacion)}
              helperText={errores.confirmacion}
            />
          </Stack>
        )}

        <BotonAccion
          type="submit"
          fullWidth
          cargando={cargando}
          textoCargando={
            verificandoCodigo ? 'Verificando código…' : 'Actualizando contraseña…'
          }
          endIcon={<IconoFlechaDerecha />}
          sx={{ mt: 3 }}
        >
          {verificandoCodigo ? 'Verificar código' : 'Restablecer contraseña'}
        </BotonAccion>
      </Box>

      {!verificandoCodigo && (
        <Typography sx={{ mt: 2, textAlign: 'center' }}>
          <Link component="button" type="button" onClick={onVolverCodigo}>
            Ingresar otro código
          </Link>
        </Typography>
      )}
    </>
  )
}