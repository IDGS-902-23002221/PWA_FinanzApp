import { Box, Button, Chip, Stack, Tooltip, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { IconoCheck } from '../../../components/ui/Iconos.jsx'
import Revelar from '../../../components/ui/Revelar.jsx'
import SimulacionCartera from './SimulacionCartera.jsx'
import { APK_URL, BLANCO, BORDE_SOBRE_OSCURO,PETROLEO,TEXTO_SOBRE_OSCURO,contenedor,} from '../constantes/constantes.js'

export default function SeccionHero() {
  return (
    <Box sx={{ backgroundColor: PETROLEO, color: BLANCO }}>
      <Box sx={{ ...contenedor, pt: { xs: 4, md: 6 }, pb: { xs: 8, md: 11 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
            gap: { xs: 6, md: 8 },
            alignItems: 'center',
          }}
        >
          <Revelar>
            <Typography
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--color-acento)',
              }}
            >
              Finanzas compartidas sin enredos
            </Typography>
            <Typography
              component="h1"
              sx={{
                mt: 2,
                fontSize: { xs: '2.4rem', md: '3.5rem' },
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: '-0.035em',
              }}
            >
              Las cuentas claras también{' '}
              <Box component="span" sx={{ color: 'var(--color-acento)' }}>
                se ven bien
              </Box>
            </Typography>
            <Typography
              sx={{
                mt: 2.5,
                maxWidth: 500,
                fontSize: '1.1rem',
                color: TEXTO_SOBRE_OSCURO,
              }}
            >
              Organiza carteras de hogar, viajes y eventos. Invita a quien
              quieras, registra cada movimiento y cierra con el balance exacto.
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ mt: 3.5, alignItems: { xs: 'stretch', sm: 'center' } }}
            >
              <Button
                component={RouterLink}
                to="/registro"
                sx={{
                  backgroundColor: BLANCO,
                  color: PETROLEO,
                  fontWeight: 700,
                  '&:hover': { backgroundColor: 'var(--color-acento)' },
                }}
              >
                Crear cuenta gratis
              </Button>
              {APK_URL ? (
                <Button
                  component="a"
                  href={APK_URL}
                  variant="outlined"
                  download
                  sx={{
                    color: BLANCO,
                    borderColor: BORDE_SOBRE_OSCURO,
                    '&:hover': { borderColor: BLANCO },
                  }}
                >
                  Descargar app
                </Button>
              ) : (
                <Tooltip title="La descarga estará disponible pronto.">
                  <Chip
                    label="App Android: próximamente"
                    sx={{
                      height: 44,
                      color: BLANCO,
                      border: `1px dashed ${BORDE_SOBRE_OSCURO}`,
                      backgroundColor: 'transparent',
                      fontWeight: 600,
                    }}
                  />
                </Tooltip>
              )}
            </Stack>

            <Stack direction="row" sx={{ mt: 4, flexWrap: 'wrap', gap: 2.5 }}>
              {['Carteras ilimitadas', 'Invitación con QR', 'Balance automático'].map(
                (texto) => (
                  <Stack
                    key={texto}
                    direction="row"
                    spacing={0.75}
                    sx={{ alignItems: 'center' }}
                  >
                    <IconoCheck sx={{ fontSize: 16, color: 'var(--color-acento)' }} />
                    <Typography variant="body2" sx={{ color: BLANCO }}>
                      {texto}
                    </Typography>
                  </Stack>
                ),
              )}
            </Stack>
          </Revelar>

          <Revelar
            delay={140}
            sx={{ position: 'relative', display: 'flex', justifyContent: 'center' }}
          >
            <SimulacionCartera />
            <Box
              sx={{
                display: { xs: 'none', sm: 'flex' },
                position: 'absolute',
                top: -16,
                left: { sm: -8, md: -16 },
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.75,
                borderRadius: 'var(--radio-md)',
                backgroundColor: BLANCO,
                color: PETROLEO,
                border: '1px solid var(--color-borde)',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
              }}
            >
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-seleccion)',
                  color: 'var(--color-seleccion-texto)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconoCheck sx={{ fontSize: 13 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                Gasto registrado
              </Typography>
            </Box>
          </Revelar>
        </Box>
      </Box>
    </Box>
  )
}
