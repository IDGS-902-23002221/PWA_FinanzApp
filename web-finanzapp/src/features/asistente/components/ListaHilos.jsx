import { Box, Button, IconButton, Typography } from '@mui/material'
import { capitalizar } from '../utils/texto.js'
import { IconoEliminar, IconoNuevo } from './IconosAsistente.jsx'

export default function ListaHilos({ hilos, hiloId, onAbrir, onEliminar, onNuevo }) {
  return (
    <Box
      component="nav"
      aria-label="Conversaciones"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        p: 1.5,
      }}
    >
      <Typography
        sx={{
          px: 1,
          pt: 0.5,
          pb: 1.25,
          fontSize: '0.6875rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--color-texto-terciario)',
        }}
      >
        Conversaciones
      </Typography>

      <Button
        variant="outlined"
        size="small"
        startIcon={<IconoNuevo />}
        onClick={onNuevo}
        sx={{
          justifyContent: 'flex-start',
          mb: 1.5,
          borderColor: 'var(--color-borde)',
          color: 'var(--color-texto)',
          backgroundColor: 'var(--color-superficie)',
          '&:hover': {
            borderColor: 'var(--color-borde-fuerte)',
            backgroundColor: 'var(--color-superficie-suave)',
          },
        }}
      >
        Nuevo chat
      </Button>

      <Box sx={{ flexGrow: 1, overflowY: 'auto', mx: -0.5, px: 0.5 }}>
        {hilos.length === 0 && (
          <Typography
            sx={{ px: 1, py: 1, fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}
          >
            Aún no hay conversaciones.
          </Typography>
        )}

        {hilos.map((hilo) => {
          const activo = hilo.id === hiloId
          return (
            <Box
              key={hilo.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                borderRadius: 'var(--radio-md)',
                mb: 0.5,
                backgroundColor: activo ? 'var(--color-seleccion)' : 'transparent',
                '&:hover': {
                  backgroundColor: activo
                    ? 'var(--color-seleccion)'
                    : 'var(--color-superficie-suave)',
                },
                '&:hover .accion-hilo': { opacity: 1 },
              }}
            >
              <Box
                component="button"
                type="button"
                onClick={() => onAbrir(hilo.id)}
                aria-current={activo ? 'true' : undefined}
                sx={{
                  flex: 1,
                  minWidth: 0,
                  px: 1.25,
                  py: 1,
                  border: 0,
                  background: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  font: 'inherit',
                  color: activo
                    ? 'var(--color-seleccion-texto)'
                    : 'var(--color-texto)',
                }}
              >
                <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 600 }}>
                  {capitalizar(hilo.titulo)}
                </Typography>
              </Box>
              <IconButton
                className="accion-hilo"
                size="small"
                aria-label={`Eliminar chat ${hilo.titulo}`}
                onClick={() => onEliminar(hilo)}
                sx={{
                  mr: 0.5,
                  opacity: { xs: 1, md: 0 },
                  transition: 'opacity 120ms',
                  color: 'var(--color-texto-terciario)',
                }}
              >
                <IconoEliminar sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}
