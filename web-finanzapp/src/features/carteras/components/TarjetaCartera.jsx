import PropTypes from 'prop-types'
import { Box, Button, ButtonBase, IconButton, Stack, Typography } from '@mui/material'
import { IconoCalendario,IconoFlechaDerecha,IconoLapiz,IconoPapelera,} from '../../../components/ui/Iconos.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { aparienciaCategoria } from '../utils/aparienciaCategoria.js'

const ESTILO_ROL = {
  Propietario: { backgroundColor: 'var(--color-superficie-suave)',color: 'var(--color-texto-secundario)',
  },
  Colaborador: {backgroundColor: 'var(--color-seleccion)',color: 'var(--color-seleccion-texto)',
  },
}

function Etiqueta({ children, sx }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 1.25,
        py: 0.5,
        borderRadius: 'var(--radio-pill)',
        fontSize: '0.6875rem',
        fontWeight: 700,
        lineHeight: '16.5px',
        ...sx,
      }}
    >
      {children}
    </Box>
  )
}


TarjetaCartera.propTypes = {
  nombre: PropTypes.string.isRequired,
  categoria: PropTypes.string.isRequired,
  descripcion: PropTypes.string,
  rol: PropTypes.string.isRequired,
  estatus: PropTypes.string.isRequired,
  periodo: PropTypes.string,
  onAbrir: PropTypes.func.isRequired,
  onEditar: PropTypes.func,
  onInactivar: PropTypes.func,
}

function TarjetaCartera({
  nombre,
  categoria,
  descripcion,
  rol,
  estatus,
  periodo,
  onAbrir,
  onEditar,
  onInactivar,
}) {
  const { fondo, icono, Icono } = aparienciaCategoria(categoria)
  const puedeAdministrar = rol === 'Propietario' && estatus === 'Activa'
  return (
    <Tarjeta sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Box sx={{ height: '6px', backgroundColor: fondo }} />

      {/* CA4 de HU-03.2: el cuerpo de la tarjeta abre el detalle. */}
      <ButtonBase
        onClick={onAbrir}
        aria-label={`Abrir la cartera ${nombre}`}
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          textAlign: 'left',
          p: 2.5,
          pb: 2,
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 'var(--radio-pill)',
                backgroundColor: fondo,
                color: icono,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icono sx={{ fontSize: 20 }} />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: '1rem',
                  fontWeight: 700,
                  lineHeight: '24px',
                  color: 'var(--color-texto)',
                }}
              >
                {nombre}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 1,
                  mt: 0.75,
                }}
              >
                <Etiqueta
                  sx={{
                    backgroundColor: 'var(--color-superficie-suave)',
                    color: 'var(--color-texto-secundario)',
                  }}
                >
                  {categoria}
                </Etiqueta>
                <Etiqueta sx={ESTILO_ROL[rol]}>{rol}</Etiqueta>
                <Etiqueta
                  sx={{
                    border: '1px solid var(--color-exito)',
                    color: 'var(--color-exito)',
                  }}
                >
                  {estatus}
                </Etiqueta>
              </Box>

              {periodo && (
                <Box sx={{ mt: 1, display: 'flex' }}>
                  <Etiqueta
                    sx={{
                      border: '1px solid var(--color-borde)',
                      color: 'var(--color-texto-secundario)',
                      fontWeight: 600,
                      gap: 0.75,
                    }}
                  >
                    <IconoCalendario sx={{ fontSize: 13 }} />
                    {periodo}
                  </Etiqueta>
                </Box>
              )}
            </Box>
          </Stack>

        {descripcion && (
          <Typography
            title={descripcion}
            sx={{
              mt: 1.5,
              fontSize: '0.875rem',
              lineHeight: '21px',
              color: 'var(--color-texto-secundario)',
              overflowWrap: 'anywhere',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {descripcion}
          </Typography>
        )}
      </ButtonBase>

      <Box
        sx={{
          px: 2.5,
          pb: 2.5,
          pt: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderTop: '0.8px solid var(--color-superficie-suave)',
        }}
      >
          <Button
            variant="contained"
            startIcon={<IconoFlechaDerecha sx={{ fontSize: 14 }} />}
            onClick={onAbrir}
            sx={{
              flex: 1,
              borderRadius: 'var(--radio-md)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              textTransform: 'none',
              backgroundColor: 'var(--color-primario)',
              color: 'var(--color-sobre-primario)',
            }}
          >
            Abrir cartera
          </Button>

          {puedeAdministrar && (
            <>
              <IconButton
                size="small"
                aria-label="Editar cartera"
                onClick={onEditar}
                sx={{
                  border: '1px solid var(--color-borde-fuerte)',
                  color: 'var(--color-texto-secundario)',
                }}
              >
                <IconoLapiz sx={{ fontSize: 14 }} />
              </IconButton>

              <IconButton
                size="small"
                aria-label="Eliminar cartera"
                onClick={onInactivar}
                sx={{
                  border: '1px solid var(--color-acento)',
                  color: 'var(--color-alerta)',
                }}
              >
                <IconoPapelera sx={{ fontSize: 14 }} />
              </IconButton>
            </>
          )}
        </Box>
    </Tarjeta>
  )
}
export default TarjetaCartera
