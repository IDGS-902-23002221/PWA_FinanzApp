import AuthLayout from '../components/AuthLayout.jsx'
import FormularioRestablecerContrasenia from '../components/FormularioRestablecerContrasenia.jsx'
import useRestablecerContrasenia from '../hooks/useRestablecerContrasenia.js'

export default function RestablecerContrasenia() {
  const formulario = useRestablecerContrasenia()

  return (
    <AuthLayout volverA="/recuperar" textoVolver="Volver a recuperación">
      <FormularioRestablecerContrasenia
        correo={formulario.correo}
        paso={formulario.paso}
        codigo={formulario.codigo}
        contrasenia={formulario.contrasenia}
        confirmacion={formulario.confirmacion}
        errores={formulario.errores}
        error={formulario.error}
        mensaje={formulario.mensaje}
        cargando={formulario.cargando}
        onCodigo={formulario.cambiarCodigo}
        onContrasenia={formulario.cambiarContrasenia}
        onConfirmacion={formulario.cambiarConfirmacion}
        onVerificar={formulario.verificar}
        onRestablecer={formulario.restablecer}
        onVolverCodigo={formulario.volverAlCodigo}
      />
    </AuthLayout>
  )
}