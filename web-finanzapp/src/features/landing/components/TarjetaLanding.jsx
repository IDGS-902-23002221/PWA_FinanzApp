import { Box } from '@mui/material'
import { sxTarjeta } from '../constantes/constantes.js'

export default function TarjetaLanding({ children, sx }) {
  return <Box sx={{ ...sxTarjeta, ...sx }}>{children}</Box>
}
