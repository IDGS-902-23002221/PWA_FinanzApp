import { Alert, Box, Link, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import AuthHeader from './AuthHeader.jsx'
import CampoContrasenia from './CampoContrasenia.jsx'
import { IconoFlechaDerecha } from './IconosAuth.jsx'

export default function FormularioRegistro({ formulario, errores, error, cargando, onCampo, onEnviar }) {
  return (
    <>
      <AuthHeader
        titulo="Crea tu cuenta"
        descripcion="Regístrate para empezar a organizar tus carteras y gastos."
      />
      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

      <Box component="form" noValidate onSubmit={onEnviar} sx={{ mt: 3 }}>
        <Stack spacing={2}>
          <CampoTexto
            required
            label="Nombre"
            autoComplete="given-name"
            value={formulario.nombreUsuario}
            onChange={(evento) => onCampo('nombreUsuario', evento.target.value)}
            error={Boolean(errores.nombreUsuario)}
            helperText={errores.nombreUsuario}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <CampoTexto
            required
            label="Apellido paterno"
            autoComplete="family-name"
            value={formulario.apaterno}
            onChange={(evento) => onCampo('apaterno', evento.target.value)}
            error={Boolean(errores.apaterno)}
            helperText={errores.apaterno}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <CampoTexto
            label="Apellido materno (opcional)"
            value={formulario.amaterno}
            onChange={(evento) => onCampo('amaterno', evento.target.value)}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <CampoTexto
            required
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={formulario.correo}
            onChange={(evento) => onCampo('correo', evento.target.value)}
            error={Boolean(errores.correo)}
            helperText={errores.correo}
          />
          <CampoContrasenia
            required
            label="Contraseña"
            autoComplete="new-password"
            value={formulario.contrasenia}
            onChange={(evento) => onCampo('contrasenia', evento.target.value)}
            error={Boolean(errores.contrasenia)}
            helperText={errores.contrasenia || 'Mínimo 8 caracteres, una mayúscula y un número.'}
          />
          <CampoContrasenia
            required
            label="Confirmar contraseña"
            autoComplete="new-password"
            value={formulario.confirmacion}
            onChange={(evento) => onCampo('confirmacion', evento.target.value)}
            error={Boolean(errores.confirmacion)}
            helperText={errores.confirmacion}
          />
        </Stack>

        <BotonAccion
          type="submit"
          fullWidth
          cargando={cargando}
          textoCargando="Creando cuenta…"
          endIcon={<IconoFlechaDerecha />}
          sx={{ mt: 3 }}
        >
          Crear cuenta
        </BotonAccion>
      </Box>

      <Typography sx={{ mt: 3, textAlign: 'center', color: 'var(--color-texto-secundario)' }}>
        ¿Ya tienes una cuenta?{' '}
        <Link component={RouterLink} to="/login">Inicia sesión</Link>
      </Typography>
    </>
  )
}