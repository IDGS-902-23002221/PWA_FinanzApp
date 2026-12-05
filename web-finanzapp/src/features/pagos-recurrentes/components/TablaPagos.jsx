import {Box,Button,Chip,Table,TableBody,TableCell, TableContainer,TableHead,  TableRow, Tooltip, Typography,} from '@mui/material'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'
import { IconoCheck } from '../../../components/ui/Iconos.jsx'
import { venceHoyOAntes } from '../../../utils/fechas.js'

const COLUMNAS = ['Concepto','Categoría','Monto','Frecuencia','Próximo vencimiento', 'Estado',]

function obtenerAlineacion(columna) {
  if (columna === 'Monto') return 'right'
  return 'left'}

export default function TablaPagos({ pagos, esPropietario, nombreCategoria, hoy,marcandoId,onMarcar,onEditar,onEliminar,
}) {
  const columnas = [...COLUMNAS]

  if (esPropietario) {
    columnas.push('Acciones')
  }

  return (
    <TableContainer
      sx={{
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
        backgroundColor: 'var(--color-superficie)',
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            {columnas.map((columna) => (
              <TableCell
                key={columna}
                align={obtenerAlineacion(columna)}
                sx={{
                  fontWeight: 700,
                  color: 'var(--color-texto-secundario)',
                  backgroundColor: 'var(--color-superficie-suave)',
                }}
              >
                {columna}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {pagos.map((pago) => {
            const venceHoy = venceHoyOAntes(pago.proximaEjecucion, hoy)
            const estaPendiente = pago.estado === 'Pendiente'
            const estaProgramado = estaPendiente && !venceHoy
            const estaMarcando = marcandoId === pago.id

            let fechaVencimiento = 'Sin fecha'
            if (pago.proximaEjecucion) {
              fechaVencimiento = formatearFecha(pago.proximaEjecucion)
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

            let textoBotonMarcar = 'Marcar hecho'
            if (estaMarcando) {
              textoBotonMarcar = 'Marcando…'
            }

            return (
              <TableRow key={pago.id}>
                <TableCell sx={{ fontWeight: 600 }}>{pago.nombre}</TableCell>
                <TableCell>{nombreCategoria(pago.categoriaId)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  {formatearMonto(pago.monto)}
                </TableCell>
                <TableCell>{pago.frecuencia}</TableCell>
                <TableCell>
                  <Typography sx={{ fontSize: '0.875rem' }}>
                    {fechaVencimiento}
                  </Typography>

                  {pago.ultimaEjecucion?.fechaProgramada && (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        mt: 0.25,
                      }}
                    >
                      <IconoCheck
                        sx={{ fontSize: 13, color: 'var(--color-exito)' }}
                      />
                      <Typography
                        sx={{
                          fontSize: '0.75rem',
                          color: 'var(--color-texto-terciario)',
                        }}
                      >
                        Último pago:{' '}
                        {formatearFecha(pago.ultimaEjecucion.fechaProgramada)}
                      </Typography>
                    </Box>
                  )}
                </TableCell>
                <TableCell>
                  <Chip
                    label={etiquetaEstado}
                    size="small"
                    sx={{
                      backgroundColor: 'var(--color-superficie-suave)',
                      color: colorEstado,
                      fontWeight: 600,
                    }}
                  />
                </TableCell>

                {esPropietario && (
                  <TableCell>
                    {pago.estado !== 'Cancelado' && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 0.5,
                        }}
                      >
                        {estaPendiente && (
                          <Tooltip title={ayudaMarcar}>
                            <span>
                              <Button
                                size="small"
                                variant="contained"
                                startIcon={<IconoCheck sx={{ fontSize: 15 }} />}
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
                      </Box>
                    )}
                  </TableCell>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
