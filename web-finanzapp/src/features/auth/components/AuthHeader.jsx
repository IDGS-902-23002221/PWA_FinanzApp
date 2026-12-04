import { Typography } from '@mui/material'

export default function AuthHeader({ titulo, descripcion }) {
  return (
    <>
      <Typography variant="h1" sx={{ color: 'var(--color-texto)' }}>
        {titulo}
      </Typography>
      {descripcion && (
        <Typography sx={{ mt: 1, color: 'var(--color-texto-terciario)' }}>
          {descripcion}
        </Typography>
      )}
    </>
  )
}
