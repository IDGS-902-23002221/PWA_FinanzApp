import AuthLayout from '../components/AuthLayout.jsx'
import FormularioLogin from '../components/FormularioLogin.jsx'
import useLogin from '../hooks/useLogin.js'

export default function Login() {
  const formulario = useLogin()

  return (
    <AuthLayout>
      <FormularioLogin
        correo={formulario.correo}
        contrasenia={formulario.contrasenia}
        errores={formulario.errores}
        error={formulario.error}
        mensaje={formulario.mensaje}
        cargando={formulario.cargando}
        onCorreo={formulario.cambiarCorreo}
        onContrasenia={formulario.cambiarContrasenia}
        onEnviar={formulario.enviar}
      />
    </AuthLayout>
  )
}
