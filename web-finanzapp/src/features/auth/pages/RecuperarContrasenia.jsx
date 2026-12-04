import AuthLayout from '../components/AuthLayout.jsx'
import AuthHeader from '../components/AuthHeader.jsx'

export default function RecuperarContrasenia() {
  return (
    <AuthLayout volverA="/login" textoVolver="Volver al inicio de sesión">
      <AuthHeader titulo="Recuperar contraseña" />
    </AuthLayout>
  )
}
