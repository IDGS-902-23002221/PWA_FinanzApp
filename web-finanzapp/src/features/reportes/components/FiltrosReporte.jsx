import { Autocomplete, Box, ListSubheader, MenuItem, Stack } from '@mui/material'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { PRESETS } from '../constantes/constantes.js'

export default function FiltrosReporte({
  filtros,
  opcionesTipo,
  carterasFiltradas,
  periodos,
  onChange,
  exportando,
  hayDatos,
  onExportar,
}) {
  let ayudaPeriodo = 'Primero elige una cartera.'
  if (filtros.carteraId) {
    ayudaPeriodo = 'Elige un periodo.'
    if (filtros.preset) ayudaPeriodo = undefined
  }

  let ayudaCartera = 'El reporte es de una sola cartera.'
  if (carterasFiltradas.length === 0) {
    ayudaCartera = 'No hay carteras de este tipo.'
  }

  function cambiarCartera(cartera) {
    if (!cartera) {
      onChange('carteraId', '')
      return
    }

    onChange('carteraId', String(cartera.id))
  }

  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(3, minmax(0, 1fr))',
          },
          gap: 2,
        }}
      >
        <CampoTexto
          select
          size="small"
          label="Tipo"
          value={filtros.tipo}
          onChange={(evento) => onChange('tipo', evento.target.value)}
        >
          {opcionesTipo.map((opcion) => (
            <MenuItem key={opcion.valor || 'todos'} value={opcion.valor}>
              {opcion.etiqueta}
            </MenuItem>
          ))}
        </CampoTexto>

        <Autocomplete
          options={carterasFiltradas}
          value={
            carterasFiltradas.find(
              (cartera) => String(cartera.id) === String(filtros.carteraId),
            ) ?? null
          }
          onChange={(_evento, cartera) => cambiarCartera(cartera)}
          getOptionLabel={(cartera) => cartera.nombre}
          isOptionEqualToValue={(opcion, valor) =>
            String(opcion.id) === String(valor.id)
          }
          noOptionsText="No hay carteras para este tipo"
          renderInput={(params) => (
            <CampoTexto
              {...params}
              size="small"
              label="Cartera"
              helperText={ayudaCartera}
            />
          )}
        />

        <CampoTexto
          select
          size="small"
          label="Periodo"
          value={filtros.preset}
          onChange={(evento) => onChange('preset', evento.target.value)}
          disabled={!filtros.carteraId}
          helperText={ayudaPeriodo}
        >
          {periodos.length > 0 && (
            <ListSubheader>Periodos de la cartera</ListSubheader>
          )}

          {periodos.map((periodo) => (
            <MenuItem
              key={periodo.idPeriodo}
              value={`periodo:${periodo.idPeriodo}`}
            >
              {periodo.nombre} ({formatearFecha(periodo.fechaInicio)} –{' '}
              {formatearFecha(periodo.fechaFin)})
            </MenuItem>
          ))}

          {periodos.length > 0 && <ListSubheader>Otros rangos</ListSubheader>}

          {PRESETS.map((preset) => (
            <MenuItem key={preset.valor} value={preset.valor}>
              {preset.etiqueta}
            </MenuItem>
          ))}
        </CampoTexto>

        {filtros.preset === 'personalizado' && (
          <>
            <CampoTexto
              size="small"
              label="Desde"
              type="date"
              value={filtros.fechaInicio}
              onChange={(evento) => onChange('fechaInicio', evento.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <CampoTexto
              size="small"
              label="Hasta"
              type="date"
              value={filtros.fechaFin}
              onChange={(evento) => onChange('fechaFin', evento.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </>
        )}
      </Box>

      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{ mt: 2, flexWrap: 'wrap' }}
      >
        <BotonAccion
          variant="outlined"
          disabled={!hayDatos || Boolean(exportando)}
          cargando={exportando === 'CSV'}
          textoCargando="Generando..."
          onClick={() => onExportar('CSV')}
        >
          Exportar CSV
        </BotonAccion>
        <BotonAccion
          variant="outlined"
          disabled={!hayDatos || Boolean(exportando)}
          cargando={exportando === 'PDF'}
          textoCargando="Generando..."
          onClick={() => onExportar('PDF')}
        >
          Exportar PDF
        </BotonAccion>
      </Stack>
    </Tarjeta>
  )
}
