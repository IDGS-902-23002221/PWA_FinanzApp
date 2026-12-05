import { useOutletContext } from 'react-router-dom'
import { Box, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material'
import useResumenCartera from '../hooks/useResumenCartera.js'
import TarjetasResumenCartera from '../components/TarjetasResumenCartera.jsx'
import GraficasResumenCartera from '../components/GraficasResumenCartera.jsx'
import UltimasTransacciones from '../components/UltimasTransacciones.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import IconoAvatar from '../../../components/atoms/IconoAvatar.jsx'
import { IconoArchivo } from '../../../components/ui/Iconos.jsx'

function ResumenCartera() {
  const { cartera, id, recarga, periodoId, setPeriodoId } = useOutletContext()
  const { ultimas, errorUltimas, periodos } = useResumenCartera(id, { recarga, periodoId,})
  
  if (!cartera) return null

  const { resumen, series, colaboradores, resumenPeriodo } = cartera
  const esHogar = cartera.categoria === 'Hogar'
  const presupuestoInicial = resumen.presupuestoInicial ?? 0
  const ingresos = resumenPeriodo?.totalIngresos ?? resumen.totalIngresos
  const gastos = resumenPeriodo?.totalGastos ?? resumen.totalGastos
  const disponible = esHogar ? ingresos - gastos : presupuestoInicial - gastos
  const sinMovimientos = ingresos === 0 && gastos === 0
  const periodoElegido = periodos.find(
    (periodo) => String(periodo.idPeriodo) === String(periodoId),
  )

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box>
          <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
            {periodoElegido
              ? `Periodo: ${periodoElegido.nombre}`
              : 'Resumen de la cartera completa'}
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
            {periodos.length === 0
              ? 'Esta cartera todavía no tiene periodos.'
              : 'Las tarjetas, gráficas y movimientos responden al periodo elegido.'}
          </Typography>
        </Box>
        <TextField
          select
          size="small"
          label="Periodo"
          value={periodoId}
          onChange={(evento) => setPeriodoId(evento.target.value)}
          slotProps={{
            select: { displayEmpty: true },
            inputLabel: { shrink: true },
          }}
          sx={{ width: { xs: '100%', sm: 250 } }}
        >
          <MenuItem value="">Todo el historial</MenuItem>
          {periodos.map((periodo) => (
            <MenuItem key={periodo.idPeriodo} value={String(periodo.idPeriodo)}>
              {periodo.nombre}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {colaboradores.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {colaboradores.map((persona) => (
            <Chip
              key={persona.idUsuario}
              avatar={<IconoAvatar iniciales={persona.iniciales} tamano={24} />}
              label={`${persona.nombre} · ${persona.rol}`}
              sx={{
                backgroundColor: 'var(--color-superficie)',
                border: '1px solid var(--color-borde)',
                fontWeight: 600,
              }}
            />
          ))}
        </Stack>
      )}

      <TarjetasResumenCartera
        esHogar={esHogar}
        presupuestoInicial={presupuestoInicial}
        ingresos={ingresos}
        gastos={gastos}
        disponible={disponible}
      />

      {sinMovimientos && (
        <EstadoVacio
          Icono={IconoArchivo}
          titulo={
            periodoElegido
              ? `Sin movimientos en ${periodoElegido.nombre}`
              : 'Esta cartera todavía no tiene transacciones'
          }
          descripcion={
            periodoElegido
              ? 'Elige otro periodo o vuelve a "Todo el historial".'
              : 'Cuando registres el primer movimiento verás aquí las gráficas.'
          }
        />
      )}

      <GraficasResumenCartera
        esHogar={esHogar}
        series={series}
        presupuestoInicial={presupuestoInicial}
        gastos={gastos}
      />

      <UltimasTransacciones items={ultimas} error={errorUltimas} />
    </Stack>
  )
}

export default ResumenCartera
