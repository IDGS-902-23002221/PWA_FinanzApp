import PropTypes from 'prop-types'
import { Paper } from '@mui/material'


const sxBase = {
  border: '1px solid var(--color-borde)',
  borderRadius: 'var(--radio-lg)',
  backgroundColor: 'var(--color-superficie)',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
}

function Tarjeta({ children, sx, ...resto }) {
  return (
    <Paper elevation={0} sx={[sxBase, sx]} {...resto}>
      {children}
    </Paper>
  )
}

Tarjeta.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
}

export default Tarjeta
