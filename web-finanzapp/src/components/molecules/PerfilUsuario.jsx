import { Box, Typography } from '@mui/material'
import { NavLink } from 'react-router-dom'
import IconoAvatar from '../atoms/IconoAvatar.jsx'

export default function PerfilUsuario({ usuario }) {
  const nombre = [
    usuario?.nombreUsuario,
    usuario?.apaterno,
    usuario?.amaterno,
  ]
    .filter(Boolean)
    .join(' ') || 'Usuario'

  return (
    <Box component={NavLink}
          to="/ajustes"
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, color: 'inherit', textDecoration: 'none' }}>
      <IconoAvatar nombre={nombre} apellido={usuario?.apaterno} foto={usuario?.foto} />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          noWrap
          title={nombre}
          sx={{ fontSize: '0.8125rem', fontWeight: 700 }}
        >
          {nombre}
        </Typography>
        <Typography
          noWrap
          title={usuario?.correo || ''}
          sx={{ fontSize: '0.75rem', color: 'var(--color-texto-secundario)' }}
        >
          {usuario?.correo || ''}
        </Typography>
      </Box>
    </Box>
  )
}