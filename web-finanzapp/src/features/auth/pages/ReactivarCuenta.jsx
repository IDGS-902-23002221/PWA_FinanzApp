import AuthLayout from '../components/AuthLayout.jsx'
import AuthHeader from '../components/AuthHeader.jsx'

export default function ReactivarCuenta() {
  return (
    <AuthLayout volverA="/login" textoVolver="Volver al inicio de sesión">
      <AuthHeader titulo="Reactivar Cuenta" />
    </AuthLayout>
  )
}
