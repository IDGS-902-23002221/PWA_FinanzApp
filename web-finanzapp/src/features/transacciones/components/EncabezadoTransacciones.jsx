import { Chip, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { formatearMonto } from '../../../utils/formato.js'

export default function EncabezadoTransacciones({ esHogar,  periodoId,  periodos, onCambiarPeriodo, totales,
}) {
  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Transacciones
        </Typography>

        {esHogar && (
          <TextField
            size="small"
            select
            label="Periodo"
            value={periodoId}
            onChange={(evento) => onCambiarPeriodo(evento.target.value)}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="">Todos los periodos</MenuItem>
            {periodos.map((periodo) => (
              <MenuItem key={periodo.idPeriodo} value={String(periodo.idPeriodo)}>
                {periodo.nombre}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 2, flexWrap: 'wrap' }}>
        <Chip
          label={`Ingresos: ${formatearMonto(totales.totalIngresos)}`}
          sx={{
            backgroundColor: 'var(--color-superficie-suave)',
            color: 'var(--color-exito)',
            fontWeight: 700,
          }}
        />
        <Chip
          label={`Gastos: ${formatearMonto(totales.totalGastos)}`}
          sx={{
            backgroundColor: 'var(--color-seleccion)',
            color: 'var(--color-error)',
            fontWeight: 700,
          }}
        />
        <Chip
          label={`Balance: ${formatearMonto(totales.balance)}`}
          sx={{
            backgroundColor: 'var(--color-superficie)',
            border: '1px solid var(--color-borde)',
            fontWeight: 700,
          }}
        />
      </Stack>
    </>
  )
}
