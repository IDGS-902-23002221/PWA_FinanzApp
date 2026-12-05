import { useOutletContext } from 'react-router-dom'
import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import { IconoCandado } from '../../../components/ui/Iconos.jsx'
import BitacoraIngresos from '../components/BitacoraIngresos.jsx'
import CodigoInvitacion from '../components/CodigoInvitacion.jsx'
import useInvitacionCartera from '../hooks/useInvitacionCartera.js'

function InvitacionCartera() {
  const { cartera, id } = useOutletContext()
  const esPropietario = cartera.rol === 'Propietario'

  const { datos, cargando, error, generando, generar } = useInvitacionCartera(id,esPropietario,)

  if (!esPropietario) {
    return (
      <EstadoVacio
        Icono={IconoCandado}
        titulo="Solo el propietario administra la invitación"
        descripcion="Pídele al propietario de la cartera que genere el código QR o la clave."
      />
    )
  }

  if (cargando) {
    return <Cargando variante="detalle" tarjetas={2} />
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  const invitacion = datos?.invitacion
  const ingresos = datos?.ingresos ?? []

  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Stack spacing={3}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Invitación QR
            </Typography>
            <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
              Comparte el QR o la clave de 8 caracteres.
            </Typography>
          </Box>

          <Button
            variant="contained"
            onClick={generar}
            disabled={generando || cartera.estatus !== 'Activa'}
          >
            {generando
              ? 'Generando…'
              : invitacion
                ? 'Generar nueva'
                : 'Generar invitación'}
          </Button>
        </Box>

        <CodigoInvitacion invitacion={invitacion} />
        <BitacoraIngresos ingresos={ingresos} />
      </Stack>
    </Tarjeta>
  )
}

export default InvitacionCartera
