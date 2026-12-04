import { Box, Typography } from '@mui/material'
import Logo from '../../../components/ui/Logo.jsx'
import { BLANCO, PETROLEO, TEXTO_SOBRE_OSCURO, contenedor } from '../constantes/constantes.js'

export default function FooterLanding() {
  return (
    <Box
      component="footer"
      sx={{ backgroundColor: PETROLEO, color: BLANCO }}
    >
      <Box
        sx={{
          ...contenedor,
          py: 4,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Logo variante="blanco" alto={26} conTexto />
        <Typography variant="body2" sx={{ color: TEXTO_SOBRE_OSCURO }}>
          Hecho para que las cuentas no se vuelvan un problema.
        </Typography>
      </Box>
    </Box>
  )
}
