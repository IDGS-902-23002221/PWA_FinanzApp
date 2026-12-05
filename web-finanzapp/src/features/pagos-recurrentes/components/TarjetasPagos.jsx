import { Box, Button, Chip, Stack, Tooltip, Typography } from '@mui/material'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'
import { venceHoyOAntes } from '../../../utils/fechas.js'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'

export default function TarjetasPagos({pagos, esPropietario,nombreCategoria,hoy,marcandoId,onMarcar, onEditar,onEliminar,
}) {
  return (
    <Stack spacing={1.25}>
      {pagos.map((pago) => {
        const venceHoy = venceHoyOAntes(pago.proximaEjecucion, hoy)
        const estaPendiente = pago.estado === 'Pendiente'
        const estaProgramado = estaPendiente && !venceHoy
        const estaMarcando = marcandoId === pago.id

        let textoProximoPago = 'Sin fecha'
        if (pago.proximaEjecucion) {
          textoProximoPago = `Próximo: ${formatearFecha(pago.proximaEjecucion)}`
        }

        let etiquetaEstado = pago.estado
        if (estaProgramado) {
          etiquetaEstado = 'Programado'
        }

        let colorEstado = 'var(--color-texto-secundario)'
        if (estaPendiente && venceHoy) {
          colorEstado = 'var(--color-primario)'
        }

        let ayudaMarcar = ''
        if (!venceHoy) {
          ayudaMarcar = `Disponible el ${formatearFecha(pago.proximaEjecucion)}`
        }

        let textoBotonMarcar = 'Marcar'
        if (estaMarcando) {
          textoBotonMarcar = 'Marcando…'
        }

        return (
          <Tarjeta key={pago.id} sx={{ p: 2 }}>
            <Stack
              direction="row"
              sx={{
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 1.5,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700 }}>
                  {pago.nombre}
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontSize: '0.75rem',
                    color: 'var(--color-texto-terciario)',
                  }}
                >
                  {nombreCategoria(pago.categoriaId)} · {pago.frecuencia}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.75rem',
                    color: 'var(--color-texto-terciario)',
                  }}
                >
                  {textoProximoPago}
                </Typography>
              </Box>

              <Typography sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                {formatearMonto(pago.monto)}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                gap: 1,
                mt: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <Chip
                label={etiquetaEstado}
                size="small"
                sx={{
                  backgroundColor: 'var(--color-superficie-suave)',
                  color: colorEstado,
                  fontWeight: 600,
                }}
              />
              <Box sx={{ flex: 1 }} />

              {esPropietario && pago.estado !== 'Cancelado' && (
                <>
                  {estaPendiente && (
                    <Tooltip title={ayudaMarcar}>
                      <span>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => onMarcar(pago)}
                          disabled={estaMarcando || !venceHoy}
                        >
                          {textoBotonMarcar}
                        </Button>
                      </span>
                    </Tooltip>
                  )}

                  <Button size="small" onClick={() => onEditar(pago)}>
                    Editar
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => onEliminar(pago)}
                  >
                    Eliminar
                  </Button>
                </>
              )}
            </Stack>
          </Tarjeta>
        )
      })}
    </Stack>
  )
}
