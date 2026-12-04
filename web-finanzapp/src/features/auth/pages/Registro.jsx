import AuthLayout from '../components/AuthLayout.jsx'
import FormularioRegistro from '../components/FormularioRegistro.jsx'
import useRegistro from '../hooks/useRegistro.js'

export default function Registro() {
  const formulario = useRegistro()

  return (
    <AuthLayout>
      <FormularioRegistro
        formulario={formulario.formulario}
        errores={formulario.errores}
        error={formulario.error}
        cargando={formulario.cargando}
        onCampo={formulario.cambiarCampo}
        onEnviar={formulario.enviar}
      />
    </AuthLayout>
  )
}