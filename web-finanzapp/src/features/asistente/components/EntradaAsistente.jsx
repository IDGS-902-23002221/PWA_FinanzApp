import { Box, IconButton, TextField, Typography } from '@mui/material'
import {
  IconoCamara,
  IconoEnviar,
  IconoMicrofono,
  IconoSinVoz,
  IconoVoz,
} from './IconosAsistente.jsx'

const sxAccion = {
  color: 'var(--color-texto-secundario)',
  '&:hover': { backgroundColor: 'var(--color-superficie-suave)' },
}

export default function EntradaAsistente({
  texto,
  onTexto,
  onEnviar,
  onFoto,
  onDictar,
  escuchando,
  voz,
  onVoz,
  enviando,
}) {
  function alTeclear(evento) {
    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault()
      onEnviar()
    }
  }

  return (
    <Box
      component="form"
      onSubmit={onEnviar}
      sx={{
        px: { xs: 2, sm: 3 },
        pt: 1.5,
        pb: { xs: 1.5, sm: 2 },
        borderTop: '1px solid var(--color-borde)',
        backgroundColor: 'var(--color-fondo)',
      }}
    >
      <Box sx={{ mx: 'auto', maxWidth: 820 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 0.5,
            p: 0.75,
            pl: 1.5,
            border: '1px solid var(--color-borde)',
            borderRadius: 'var(--radio-lg)',
            backgroundColor: 'var(--color-superficie)',
            transition: 'border-color 120ms',
            '&:focus-within': { borderColor: 'var(--color-borde-fuerte)' },
          }}
        >
          <TextField
            fullWidth
            multiline
            maxRows={4}
            variant="standard"
            placeholder="Escribe o dicta lo que necesitas…"
            value={texto}
            onChange={(evento) => onTexto(evento.target.value)}
            onKeyDown={alTeclear}
            slotProps={{ input: { disableUnderline: true } }}
            sx={{ '& textarea': { fontSize: '0.9rem', lineHeight: 1.5, py: 0.75 } }}
          />

          <IconButton
            size="small"
            onClick={onFoto}
            disabled={enviando}
            aria-label="Tomar foto de un ticket"
            sx={sxAccion}
          >
            <IconoCamara sx={{ fontSize: 20 }} />
          </IconButton>

          <IconButton
            size="small"
            onClick={onDictar}
            aria-label="Dictar por voz"
            sx={{ ...sxAccion, color: escuchando ? 'var(--color-error)' : undefined }}
          >
            <IconoMicrofono sx={{ fontSize: 20 }} />
          </IconButton>

          <IconButton
            size="small"
            onClick={onVoz}
            aria-label="Leer respuestas en voz alta"
            sx={sxAccion}
          >
            {voz ? (
              <IconoVoz sx={{ fontSize: 20, color: 'var(--color-primario)' }} />
            ) : (
              <IconoSinVoz sx={{ fontSize: 20 }} />
            )}
          </IconButton>

          <IconButton
            type="submit"
            disabled={enviando || !texto.trim()}
            aria-label="Enviar mensaje"
            sx={{
              width: 38,
              height: 38,
              backgroundColor: 'var(--color-primario)',
              color: 'var(--color-sobre-primario)',
              '&:hover': { backgroundColor: 'var(--color-primario)', opacity: 0.9 },
              '&.Mui-disabled': {
                backgroundColor: 'var(--color-superficie-suave)',
                color: 'var(--color-texto-terciario)',
              },
            }}
          >
            <IconoEnviar sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        <Typography
          sx={{
            mt: 0.75,
            px: 0.5,
            fontSize: '0.6875rem',
            color: 'var(--color-texto-terciario)',
          }}
        >
          El asistente necesita internet. Nada se guarda sin tu confirmación.
        </Typography>
      </Box>
    </Box>
  )
}
