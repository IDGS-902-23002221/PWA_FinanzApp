import PropTypes from 'prop-types'
import { Typography } from '@mui/material'
import Tarjeta from './Tarjeta.jsx'

function TarjetaIndicador({ etiqueta, valor, destacada = false }) {
  return (
    <Tarjeta
      sx={{
        p: 2,
        flex: 1,
        minWidth: 150,
        ...(destacada && { backgroundColor: 'var(--color-superficie-suave)' }),
      }}
    >
      <Typography variant="caption" sx={{ color: 'var(--color-texto-terciario)' }}>
        {etiqueta}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: '1.15rem', fontWeight: 800 }}>
        {valor}
      </Typography>
    </Tarjeta>
  )
}

TarjetaIndicador.propTypes = {
  etiqueta: PropTypes.string.isRequired,
  valor: PropTypes.node.isRequired,
  destacada: PropTypes.bool,
}

export default TarjetaIndicador
