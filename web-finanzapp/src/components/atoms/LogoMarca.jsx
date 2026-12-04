import { useState } from 'react'
import { Box, Typography } from '@mui/material'
import logoBlanco from '../../assets/logo-blanco.svg'
import logoColor from '../../assets/logo-color.svg'

const ARCHIVOS = { blanco: logoBlanco, color: logoColor }

function MarcaRespaldo({ variante, alto }) {
  const esBlanco = variante === 'blanco'

  return (
    <Box
      sx={{
        width: alto,
        height: alto,
        borderRadius: '50%',
        backgroundColor: esBlanco ? 'var(--paleta-blanco)' : 'var(--paleta-petroleo)',
        color: esBlanco ? 'var(--paleta-petroleo)' : 'var(--paleta-blanco)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: Math.round(alto * 0.42),
        lineHeight: 1,
        flexShrink: 0,
      }}
    >
      F
    </Box>
  )
}

export default function LogoMarca({ variante = 'color', alto = 36, conTexto = false }) {
  const [cargada, setCargada] = useState(false)
  const archivo = ARCHIVOS[variante] || ARCHIVOS.color

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      {!cargada && <MarcaRespaldo variante={variante} alto={alto} />}
      <Box
        component="img"
        src={archivo}
        alt=""
        onLoad={() => setCargada(true)}
        onError={() => setCargada(false)}
        sx={{ height: alto, width: 'auto', display: cargada ? 'block' : 'none' }}
      />
      {conTexto && (
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.01em' }}>
          FinanzApp
        </Typography>
      )}
    </Box>
  )
}