import PropTypes from 'prop-types'
import Tarjeta from './Tarjeta.jsx'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

export default function Tabla({ titulo, columnas, filas, vacio }) {
  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {titulo}
      </Typography>

      {filas.length === 0 ? (
        <Typography sx={{ mt: 2, color: 'var(--color-texto-secundario)' }}>
          {vacio}
        </Typography>
      ) : (
        <Box sx={{ mt: 1.5, overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {columnas.map((columna) => (
                  <TableCell key={columna.clave} align={columna.alineacion ?? 'left'}>
                    {columna.titulo}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filas.map((fila) => (
                <TableRow key={fila.clave}>
                  {columnas.map((columna) => (
                    <TableCell key={columna.clave} align={columna.alineacion ?? 'left'}>
                      {columna.formato ? columna.formato(fila[columna.clave]) : fila[columna.clave]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Tarjeta>
  )
}

Tabla.propTypes = {
  titulo: PropTypes.string.isRequired,
  columnas: PropTypes.arrayOf(
    PropTypes.shape({
      clave: PropTypes.string.isRequired,
      titulo: PropTypes.string.isRequired,
      alineacion: PropTypes.oneOf(['left', 'center', 'right']),
      formato: PropTypes.func,
    }),
  ).isRequired,
  filas: PropTypes.arrayOf(PropTypes.object).isRequired,
  vacio: PropTypes.string.isRequired,
}
