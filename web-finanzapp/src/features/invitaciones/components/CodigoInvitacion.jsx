import { Box, Stack, Typography } from '@mui/material'
import QRCode from 'react-qr-code'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { IconoPersonas } from '../../../components/ui/Iconos.jsx'

export default function CodigoInvitacion({ invitacion }) {
  if (!invitacion) {
    return (
      <EstadoVacio
        Icono={IconoPersonas}
        titulo="Aún no hay una invitación activa"
        descripcion="Genera una invitación para compartir la cartera con un QR o una clave de 8 caracteres."
      />
    )
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'auto 1fr' },
        gap: 3,
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          p: 2,
          backgroundColor: 'var(--paleta-blanco)',
          borderRadius: 2,
          justifySelf: 'center',
        }}
      >
        <QRCode value={invitacion.qrContenido} size={180} />
      </Box>

      <Stack spacing={1}>
        <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
          Clave
        </Typography>
        <Typography
          sx={{
            fontFamily: 'monospace',
            fontSize: '1.5rem',
            fontWeight: 800,
            letterSpacing: '0.2rem',
          }}
        >
          {invitacion.codigo}
        </Typography>
        <Typography sx={{ color: 'var(--color-texto-terciario)' }}>
          Vence: {formatearFecha(invitacion.fechaExpiracion)}
        </Typography>
        <Typography sx={{ color: 'var(--color-texto-terciario)' }}>
          Estado: {invitacion.estado}
        </Typography>
      </Stack>
    </Box>
  )
}
