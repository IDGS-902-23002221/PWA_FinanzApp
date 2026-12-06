import { Box, Button, Stack, Typography } from '@mui/material'
import { IconoAsistente, IconoCamara } from './IconosAsistente.jsx'

const FOTO = '[foto de ticket]'

function conNegritas(texto) {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((parte, indice) => {
    if (parte.startsWith('**') && parte.endsWith('**')) {
      return (
        <Box component="strong" key={indice} sx={{ fontWeight: 700 }}>
          {parte.slice(2, -2)}
        </Box>
      )
    }
    return parte
  })
}

function AvatarAsistente() {
  return (
    <Box
      aria-hidden
      sx={{
        width: 30,
        height: 30,
        flexShrink: 0,
        mt: 0.25,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        backgroundColor: 'var(--color-superficie-suave)',
        color: 'var(--color-primario)',
      }}
    >
      <IconoAsistente sx={{ fontSize: 17 }} />
    </Box>
  )
}

export default function BurbujaMensaje({ mensaje, onConfirmar, confirmando }) {
  const esUsuario = mensaje.rol === 'usuario'
  const esFoto = mensaje.contenido === FOTO
  const propuesta = mensaje.propuesta
  if (!mensaje.contenido && !propuesta) return null

  const burbuja = (
    <Box
      sx={{
        maxWidth: { xs: '88%', sm: '76%' },
        px: 1.75,
        py: 1.25,
        borderRadius: esUsuario
          ? 'var(--radio-lg) var(--radio-lg) 4px var(--radio-lg)'
          : 'var(--radio-lg) var(--radio-lg) var(--radio-lg) 4px',
        border: esUsuario ? 'none' : '1px solid var(--color-borde)',
        backgroundColor: esUsuario ? 'var(--color-primario)' : 'var(--color-superficie)',
        color: esUsuario ? 'var(--color-sobre-primario)' : 'var(--color-texto)',
      }}
    >
      {esFoto ? (
        <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
          <IconoCamara sx={{ fontSize: 18 }} />
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Foto de ticket
          </Typography>
        </Stack>
      ) : (
        <Typography
          sx={{
            fontSize: '0.9rem',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {conNegritas(mensaje.contenido)}
        </Typography>
      )}

      {propuesta && (
        <Box
          sx={{
            mt: 1.25,
            pt: 1.25,
            borderTop: esUsuario
              ? '1px solid rgba(255, 255, 255, 0.35)'
              : '1px solid var(--color-borde)',
          }}
        >
          <Typography
            sx={{
              mb: 1,
              fontSize: '0.6875rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              opacity: 0.8,
            }}
          >
            Requiere tu confirmación
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="contained"
              disabled={confirmando}
              onClick={() => onConfirmar(propuesta.mensajeId, true)}
            >
              Confirmar
            </Button>
            <Button
              size="small"
              variant="outlined"
              disabled={confirmando}
              onClick={() => onConfirmar(propuesta.mensajeId, false)}
              sx={{
                color: esUsuario ? 'inherit' : 'var(--color-texto-secundario)',
                borderColor: esUsuario ? 'currentColor' : 'var(--color-borde-fuerte)',
              }}
            >
              Rechazar
            </Button>
          </Stack>
        </Box>
      )}
    </Box>
  )

  if (esUsuario) {
    return <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>{burbuja}</Box>
  }

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
      <AvatarAsistente />
      {burbuja}
    </Box>
  )
}
