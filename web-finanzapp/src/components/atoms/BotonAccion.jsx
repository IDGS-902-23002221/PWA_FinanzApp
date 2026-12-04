import { Button } from '@mui/material'

export default function BotonAccion({
  children,
  cargando = false,
  textoCargando = 'Procesando…',
  disabled = false,
  ...props
}) {
  return (
    <Button
      variant="contained"
      disabled={disabled || cargando}
      aria-busy={cargando}
      {...props}
    >
      {cargando ? textoCargando : children}
    </Button>
  )
}
