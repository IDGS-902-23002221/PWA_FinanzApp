import PropTypes from 'prop-types'
import { useState } from 'react'
import { Box, Typography } from '@mui/material'
import logoColor from '../../assets/logo-color.svg'
import logoBlanco from '../../assets/logo-blanco.svg'

const ARCHIVOS = {
  color: logoColor,
  blanco: logoBlanco,
}


MarcaRespaldo.propTypes = {
  variante: PropTypes.string.isRequired,
  alto: PropTypes.number.isRequired,
}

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

Logo.propTypes = {
  variante: PropTypes.oneOf(['color', 'blanco']),
  alto: PropTypes.number,
  conTexto: PropTypes.bool,
}

export default function Logo({ variante = 'color', alto = 36, conTexto = false }) {
  const [cargada, setCargada] = useState(false)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
      {/* La marca de respaldo se ve hasta que el archivo esté disponible, así
          nunca aparece el ícono de imagen rota. */}
      {!cargada && <MarcaRespaldo variante={variante} alto={alto} />}

      <Box
        component="img"
        src={ARCHIVOS[variante]}
        alt=""
        onLoad={() => setCargada(true)}
        onError={() => setCargada(false)}
        sx={{
          height: alto,
          width: 'auto',
          display: cargada ? 'block' : 'none',
        }}
      />

      {conTexto && (
        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.01em' }}>
          FinanzApp
        </Typography>
      )}
    </Box>
  )
}
