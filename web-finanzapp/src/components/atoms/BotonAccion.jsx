import { Button } from '@mui/material'

export default function BotonAccion({children, cargando = false, disabled = false, ...props}) {
  return (
    <Button
      variant="contained"
      disabled={disabled || cargando}
      {...props}
    >
      {cargando ? 'Procesando…' : children}
    </Button>
  )
}