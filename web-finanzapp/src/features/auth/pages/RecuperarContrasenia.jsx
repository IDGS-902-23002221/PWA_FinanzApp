import AuthLayout from '../components/AuthLayout.jsx'
import FormularioRecuperarContrasenia from '../components/FormularioRecuperarContrasenia.jsx'
import useRecuperarContrasenia from '../hooks/useRecuperarContrasenia.js'

export default function RecuperarContrasenia() {
  const formulario = useRecuperarContrasenia()

  return (
    <AuthLayout volverA="/login" textoVolver="Volver al inicio de sesión">
      <FormularioRecuperarContrasenia
        correo={formulario.correo}
        errorCorreo={formulario.errorCorreo}
        error={formulario.error}
        cargando={formulario.cargando}
        onCorreo={formulario.cambiarCorreo}
        onEnviar={formulario.enviar}
      />
    </AuthLayout>
  )
}