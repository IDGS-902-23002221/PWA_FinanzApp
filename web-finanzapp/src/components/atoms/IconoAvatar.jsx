import Avatar from '@mui/material/Avatar'

export default function IconoAvatar({ nombre = '', apellido = '', iniciales, foto, tamano = 36 }) {
  const inicial =
    iniciales ?? ((nombre.trim().charAt(0) + apellido.trim().charAt(0)).toUpperCase() || 'US')

  return (
    <Avatar
      src={foto || undefined}
      alt={nombre}
      sx={{
        width: tamano,
        height: tamano,
        fontSize: tamano <= 28 ? '0.6875rem' : '0.875rem',
        fontWeight: 700,
        backgroundColor: 'var(--color-primario)',
        color: 'var(--color-sobre-primario)',
        flexShrink: 0,
      }}
    >
      {inicial}
    </Avatar>
  )
}