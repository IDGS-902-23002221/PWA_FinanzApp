import PropTypes from 'prop-types'
import { Alert, Box, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'
import { IconoArchivo, IconoEstrella } from '../../../components/ui/Iconos.jsx'

UltimasTransacciones.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object),
  error: PropTypes.string,
}

function UltimasTransacciones({ items = [], error = '' }) {
  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        Últimas transacciones
      </Typography>

      {error ? (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      ) : items.length === 0 ? (
        <Typography
          variant="body2"
          sx={{ mt: 2, color: 'var(--color-texto-secundario)' }}
        >
          Aún no hay transacciones.
        </Typography>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 2 }}>
          {items.map((item) => {
            const esIngreso = item.tipo === 'INGRESO'
            const Icono = esIngreso ? IconoEstrella : IconoArchivo
            const titulo =
              item.descripcion || item.categoria?.nombre || 'Sin descripción'
            const autor = item.autor?.nombre ?? 'Sin autor'
            const fecha = formatearFecha(item.fecha)

            return (
              <Box
                key={item.idTransaccion}
                sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-seleccion)',
                    color: 'var(--color-primario)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icono sx={{ fontSize: 18 }} />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }} noWrap>
                    {titulo}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: 'var(--color-texto-terciario)' }}
                    noWrap
                  >
                    {autor} · {fecha}
                  </Typography>
                </Box>

                <Typography
                  sx={{
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    color: esIngreso ? 'var(--color-primario)' : 'var(--color-negativo)',
                  }}
                >
                  {esIngreso ? '+' : '-'}
                  {formatearMonto(item.monto)}
                </Typography>
              </Box>
            )
          })}
        </Stack>
      )}
    </Tarjeta>
  )
}

export default UltimasTransacciones
