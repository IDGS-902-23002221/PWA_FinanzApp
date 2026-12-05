import { useState } from 'react'
import { Alert, Box, Button, TextField } from '@mui/material'
import IconoAvatar from '../../../components/atoms/IconoAvatar.jsx'
import { IconoCheck } from '../../../components/ui/Iconos.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import { formatearFecha } from '../../../utils/formato.js'
import { editarDatosPersonales } from '../services/ajustesApi.js'
import Dato from './Dato.jsx'
import Tarjeta from './Tarjeta.jsx'

function datosDeUsuario(usuario) {
  return {
    nombreUsuario: usuario?.nombreUsuario ?? '',
    apaterno: usuario?.apaterno ?? '',
    amaterno: usuario?.amaterno ?? '',
    correo: usuario?.correo ?? '',
  }
}

function validar({ nombreUsuario, apaterno, amaterno }) {
  const errores = {}

  if (!nombreUsuario.trim()) {
    errores.nombreUsuario = 'Ingresa tu nombre.'
  } else if (nombreUsuario.trim().length > 80) {
    errores.nombreUsuario = 'El nombre no puede exceder los 80 caracteres.'
  }

  if (apaterno.trim().length > 80) {
    errores.apaterno = 'El apellido no puede exceder los 80 caracteres.'
  }

  if (amaterno.trim().length > 80) {
    errores.amaterno = 'El apellido no puede exceder los 80 caracteres.'
  }

  return errores
}

function FormularioPerfil() {
  const { usuario, actualizarUsuario } = useAuth()
  const formularioInicial = datosDeUsuario(usuario)
  const [formulario, setFormulario] = useState(formularioInicial)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const hayCambios = Object.keys(formularioInicial).some(
    (campo) => formulario[campo] !== formularioInicial[campo],
  )

  const actualizar = (campo) => (evento) => {
    setAviso(null)
    setErrores((actuales) => ({ ...actuales, [campo]: '' }))
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  async function guardar(evento) {
    evento.preventDefault()
    if (!hayCambios || guardando) return

    const nuevosErrores = validar(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setGuardando(true)
    setAviso(null)

    try {
      const datosActualizados = await editarDatosPersonales({
        nombreUsuario: formulario.nombreUsuario.trim(),
        apaterno: formulario.apaterno.trim(),
        amaterno: formulario.amaterno.trim(),
      })

      actualizarUsuario(datosActualizados)
      setFormulario(datosDeUsuario(datosActualizados))
      setAviso({
        tipo: 'success',
        texto: 'Tus datos se actualizaron correctamente.',
      })
    } catch (error) {
      setAviso({ tipo: 'error', texto: error.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Tarjeta
      titulo="Perfil"
      subtitulo="Tu nombre y contacto se reflejan en toda la app."
      avatar={
        <IconoAvatar
          nombre={usuario?.nombreUsuario}
          apellido={usuario?.apaterno}
          tamano={44}
        />
      }
    >
      <Box component="form" noValidate onSubmit={guardar}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          <TextField
            size="small"
            required
            label="Nombre"
            autoComplete="given-name"
            value={formulario.nombreUsuario}
            onChange={actualizar('nombreUsuario')}
            error={Boolean(errores.nombreUsuario)}
            helperText={errores.nombreUsuario}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            size="small"
            label="Primer apellido"
            autoComplete="family-name"
            value={formulario.apaterno}
            onChange={actualizar('apaterno')}
            error={Boolean(errores.apaterno)}
            helperText={errores.apaterno}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            size="small"
            label="Segundo apellido"
            value={formulario.amaterno}
            onChange={actualizar('amaterno')}
            error={Boolean(errores.amaterno)}
            helperText={errores.amaterno}
            slotProps={{ htmlInput: { maxLength: 80 } }}
          />
          <TextField
            size="small"
            label="Correo electrónico"
            type="email"
            value={formulario.correo}
            helperText="El correo no se puede cambiar desde Ajustes."
            slotProps={{ htmlInput: { readOnly: true } }}
            sx={{ gridColumn: '1 / -1' }}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <Dato
            etiqueta="Fecha de registro"
            valor={formatearFecha(usuario?.fechaRegistro)}
          />
        </Box>

        {aviso && (
          <Alert severity={aviso.tipo} sx={{ mt: 2 }}>
            {aviso.texto}
          </Alert>
        )}

        <Button
          type="submit"
          variant="contained"
          startIcon={<IconoCheck />}
          disabled={!hayCambios || guardando}
          sx={{ mt: 2, px: 2, fontSize: '0.875rem' }}
        >
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </Box>
    </Tarjeta>
  )
}

export default FormularioPerfil
