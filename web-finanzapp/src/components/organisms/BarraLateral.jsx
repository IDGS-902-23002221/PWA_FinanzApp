import { useMemo } from 'react'
import { Box, Button, Typography } from '@mui/material'
import { NavLink } from 'react-router-dom'
import LogoMarca from '../atoms/LogoMarca.jsx'
import { IconoSalir } from '../atoms/IconosPanel.jsx'
import PerfilUsuario from '../molecules/PerfilUsuario.jsx'

function agruparEnlaces(enlaces) {
  return enlaces.reduce((grupos, enlace) => {
    const etiqueta = enlace.grupo || ''
    const ultimo = grupos[grupos.length - 1]

    if (ultimo?.etiqueta === etiqueta) {
      ultimo.enlaces.push(enlace)
    } else {
      grupos.push({ etiqueta, enlaces: [enlace] })
    }

    return grupos
  }, [])
}

export default function BarraLateral({
  enlaces,
  usuario,
  tema,
  enDrawer = false,
  onNavegar,
  onCerrarSesion,
}) {
  const grupos = useMemo(() => agruparEnlaces(enlaces), [enlaces])

  return (
    <Box
      component="aside"
      sx={{
        width: enDrawer ? '100%' : 256,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        height: enDrawer ? '100%' : '100vh',
        overflowY: 'auto',
        backgroundColor: 'var(--color-superficie)',
        borderRight: enDrawer ? 'none' : '1px solid var(--color-borde)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', px: 2.5, py: 2 }}>
        <LogoMarca
          variante={tema === 'oscuro' ? 'blanco' : 'color'}
          alto={30}
          conTexto
        />
      </Box>

      <Box component="nav" aria-label="Navegación principal" sx={{ flex: 1, px: 2, pb: 2 }}>
        {grupos.map((grupo, indice) => (
          <Box key={indice + '-' + grupo.etiqueta} sx={{ mt: grupo.etiqueta ? 2.5 : 1 }}>
            {grupo.etiqueta && (
              <Typography
                sx={{
                  px: 1.5,
                  mb: 0.75,
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--color-texto-terciario)',
                }}
              >
                {grupo.etiqueta}
              </Typography>
            )}
            <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {grupo.enlaces.map(({ ruta, texto, exacto }) => (
                <Box component="li" key={ruta} sx={{ mb: 0.5 }}>
                  <NavLink
                    to={ruta}
                    end={exacto}
                    onClick={onNavegar}
                    style={{ textDecoration: 'none' }}
                  >
                    {({ isActive }) => (
                      <Box
                        component="span"
                        aria-current={isActive ? 'page' : undefined}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          px: 1.5,
                          py: 1,
                          borderRadius: 'var(--radio-md)',
                          fontSize: '0.9375rem',
                          fontWeight: 600,
                          color: isActive
                            ? 'var(--color-seleccion-texto)'
                            : 'var(--color-texto)',
                          backgroundColor: isActive
                            ? 'var(--color-seleccion)'
                            : 'transparent',
                          '&:hover': {
                            backgroundColor: isActive
                              ? 'var(--color-seleccion)'
                              : 'var(--color-superficie-suave)',
                          },
                        }}
                      >
                        {texto}
                      </Box>
                    )}
                  </NavLink>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Box>

      <Box sx={{ borderTop: '1px solid var(--color-borde)', p: 2 }}>
        <PerfilUsuario usuario={usuario} />
        <Button
          fullWidth
          size="small"
          startIcon={<IconoSalir />}
          onClick={onCerrarSesion}
          sx={{
            mt: 1,
            justifyContent: 'flex-start',
            px: 1.5,
            color: 'var(--color-texto-secundario)',
            fontSize: '0.8125rem',
            borderRadius: 'var(--radio-md)',
            '&:hover': { backgroundColor: 'var(--color-superficie-suave)' },
          }}
        >
          Cerrar sesión
        </Button>
      </Box>
    </Box>
  )
}