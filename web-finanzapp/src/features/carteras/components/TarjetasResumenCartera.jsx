import PropTypes from 'prop-types'
import { Box } from '@mui/material'
import TarjetaResumen from '../../../components/molecules/TarjetaResumen.jsx'
import { IconoArchivo, IconoCartera, IconoEstrella, IconoPersonas } from '../../../components/ui/Iconos.jsx'

TarjetasResumenCartera.propTypes = {
  esHogar: PropTypes.bool.isRequired,
  presupuestoInicial: PropTypes.number,
  ingresos: PropTypes.number,
  gastos: PropTypes.number,
  disponible: PropTypes.number,
}

export default function TarjetasResumenCartera({ esHogar,presupuestoInicial, ingresos, gastos,  disponible,}) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 2,
      }}
    >
      {esHogar ? (
        <TarjetaResumen
          etiqueta="Ingresos"
          monto={ingresos}
          Icono={IconoCartera}
          fondo="var(--color-superficie-suave)"
        />) : 
        (
        <>
          <TarjetaResumen
            etiqueta="Presupuesto"
            monto={presupuestoInicial}
            Icono={IconoCartera}
            fondo="var(--color-superficie-suave)"
          />
          <TarjetaResumen
            etiqueta="Aportado"
            monto={ingresos}
            Icono={IconoPersonas}
            fondo="var(--color-seleccion)"
          />
        </>
      )}
      <TarjetaResumen
        etiqueta="Gastado"
        monto={gastos}
        Icono={IconoArchivo}
        fondo="var(--color-seleccion)"
      />
      <TarjetaResumen
        etiqueta="Disponible"
        monto={disponible}
        Icono={IconoEstrella}
        fondo="var(--color-acento)"
        colorIcono="var(--paleta-petroleo)"
      />
    </Box>
  )
}
