import { useEffect, useRef } from 'react'
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { SUGERENCIAS } from '../constantes/constants.js'
import BurbujaMensaje from './BurbujaMensaje.jsx'
import { IconoAsistente } from './IconosAsistente.jsx'

const sxSugerencia = {
  px: 1.75,
  whiteSpace: 'nowrap',
  width: { xs: '100%', sm: 'auto' },
  borderColor: 'var(--color-borde)',
  backgroundColor: 'var(--color-superficie)',
  color: 'var(--color-texto)',
  '&:hover': {
    borderColor: 'var(--color-borde-fuerte)',
    backgroundColor: 'var(--color-superficie-suave)',
  },
}

function Bienvenida({ onSugerencia, onFoto }) {
  return (
    <Stack
      spacing={2.5}
      sx={{ alignItems: 'center', textAlign: 'center', py: { xs: 3, sm: 6 }, px: 1 }}
    >
      <Box
        aria-hidden
        sx={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: 'var(--color-superficie-suave)',
          color: 'var(--color-primario)',
        }}
      >
        <IconoAsistente sx={{ fontSize: 30 }} />
      </Box>

      <Box sx={{ maxWidth: 440 }}>
        <Typography sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
          ¿En qué te ayudo?
        </Typography>
        <Typography
          sx={{ mt: 0.75, fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}
        >
          Registra gastos e ingresos, revisa tus carteras o manda la foto de un
          ticket. Nada se guarda sin tu confirmación.
        </Typography>
      </Box>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        useFlexGap
        flexWrap="wrap"
        sx={{ justifyContent: 'center', maxWidth: { xs: 300, sm: 560 }, width: '100%' }}
      >
        {SUGERENCIAS.map((sugerencia) => (
          <Button
            key={sugerencia.titulo}
            variant="outlined"
            size="small"
            onClick={() => (sugerencia.texto ? onSugerencia(sugerencia.texto) : onFoto())}
            sx={sxSugerencia}
          >
            {sugerencia.titulo}
          </Button>
        ))}
      </Stack>
    </Stack>
  )
}

export default function Conversacion({
  mensajes,
  enviando,
  aviso,
  onCerrarAviso,
  onConfirmar,
  confirmando,
  onSugerencia,
  onFoto,
  sugerirNuevoChat,
  onNuevoChat,
}) {
  const fin = useRef(null)

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [mensajes, enviando])

  return (
    <Box
      sx={{
        flexGrow: 1,
        minHeight: 0,
        overflowY: 'auto',
        px: { xs: 2, sm: 3 },
        py: 2,
      }}
    >
      {mensajes.length === 0 && !enviando ? (
        <Bienvenida onSugerencia={onSugerencia} onFoto={onFoto} />
      ) : (
        <Stack spacing={1.5} sx={{ mx: 'auto', maxWidth: 820 }}>
          {mensajes.map((mensaje) => (
            <BurbujaMensaje
              key={mensaje.id}
              mensaje={mensaje}
              onConfirmar={onConfirmar}
              confirmando={confirmando}
            />
          ))}

          {enviando && (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', pl: 5.25 }}>
              <CircularProgress size={14} />
              <Typography
                sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}
              >
                Pensando…
              </Typography>
            </Stack>
          )}
          <div ref={fin} />
        </Stack>
      )}

      {sugerirNuevoChat && (
        <Alert
          severity="info"
          sx={{ mt: 2, maxWidth: 820, mx: 'auto' }}
          action={
            <Button color="inherit" size="small" onClick={onNuevoChat}>
              Nuevo chat
            </Button>
          }
        >
          Este chat ya es largo. Abre uno nuevo para conservar el contexto.
        </Alert>
      )}

      {aviso && (
        <Alert
          severity="warning"
          onClose={onCerrarAviso}
          sx={{ mt: 2, maxWidth: 820, mx: 'auto' }}
        >
          {aviso}
        </Alert>
      )}
    </Box>
  )
}
