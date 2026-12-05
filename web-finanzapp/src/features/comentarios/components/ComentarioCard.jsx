import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'

function fechaComentario(valor) {
  if (!valor) return 'Fecha no disponible'
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(valor))
}

export default function ComentarioCard({ comentario, actualizando, onCambiarEstado }) {
  const SIGUIENTE_ESTADO = {
    PENDIENTE: { valor: 'EN_PROCESO', texto: 'Pasar a en proceso' },
    EN_PROCESO: { valor: 'COMPLETADO', texto: 'Dar por completado' },
  }

  const siguiente = SIGUIENTE_ESTADO[comentario.estado]

  return (
    <Tarjeta
      sx={{
        height: { xs: 'auto', md: 250 },
        minWidth: 0,
        p: { xs: 2, sm: 2.5 },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
      >
        <Stack spacing={0.75} sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1rem' }}>
            {comentario.nombre}
          </Typography>
          <Chip
            component="a"
            href={`mailto:${comentario.correo}`}
            label={comentario.correo}
            size="small"
            sx={{
              alignSelf: 'flex-start',
              maxWidth: '100%',
              backgroundColor: 'var(--paleta-coral)',
              color: 'var(--color-sobre-primario)',
              '& .MuiChip-label': {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              },
            }}
          />
          <Typography sx={{ color: 'var(--color-texto-terciario)', fontSize: '0.8rem' }}>
            {fechaComentario(comentario.fechaCreacion)}
          </Typography>
        </Stack>

        {siguiente ? (
          <Button
            variant="contained"
            size="small"
            disabled={actualizando}
            onClick={() => onCambiarEstado(comentario.idComentario, siguiente.valor)}
            sx={{ flexShrink: 0, maxWidth: 150, textAlign: 'center' }}
          >
            {actualizando ? 'Actualizando...' : siguiente.texto}
          </Button>
        ) : (
          <Chip
            label="Completado"
            size="small"
            sx={{
              flexShrink: 0,
              backgroundColor: 'var(--color-resuelto-fondo)',
              color: 'var(--color-resuelto)',
              fontWeight: 700,
            }}
          />
        )}
      </Stack>

      <Box
        sx={{
          mt: 2,
          pt: 1.75,
          borderTop: '1px solid var(--color-borde)',
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
        }}
      >
        <Typography
          sx={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            lineHeight: 1.7,
          }}
        >
          {comentario.comentario}
        </Typography>
      </Box>
    </Tarjeta>
  )
}
