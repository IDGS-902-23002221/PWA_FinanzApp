import { useState } from 'react'
import { Alert, Link, Stack } from '@mui/material'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constants.js'
import { CORREO_VALIDO } from '../../../utils/validaciones.js'

export default function Login() {
  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [correo, setCorreo] = useState('')
  const [contrasenia, setContrasenia] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    setError('')

    const correoLimpio = correo.trim().toLowerCase()
    if (!CORREO_VALIDO.test(correoLimpio) || !contrasenia) {
      setError('Escribe un correo y una contraseña válidos.')
      return
    }

    setCargando(true)
    try {
      const sesion = await iniciarSesion({
        correo: correoLimpio,
        contrasenia,
      })

      const destino =
        location.state?.from?.pathname ||
        PANEL_POR_ROL[sesion.usuario.rol] ||
        '/'

      navigate(destino, { replace: true })
    } catch (fallo) {
      setError(fallo.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <AuthLayout titulo="Iniciar sesión">
      <Stack component="form" spacing={2} onSubmit={enviar}>
        {error && <Alert severity="error">{error}</Alert>}

        <CampoTexto
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          value={correo}
          onChange={(evento) => setCorreo(evento.target.value)}
          required
        />

        <CampoTexto
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          value={contrasenia}
          onChange={(evento) => setContrasenia(evento.target.value)}
          required
        />

        <BotonAccion type="submit" cargando={cargando}>
          Ingresar
        </BotonAccion>

        <Link component={RouterLink} to="/recuperar">
          Olvidé mi contraseña
        </Link>
        <Link component={RouterLink} to="/registro">
          Crear cuenta
        </Link>
      </Stack>
    </AuthLayout>
  )
}