import { Alert, Box, Button } from '@mui/material'
import TarjetaCartera from './TarjetaCartera.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import { IconoMas } from '../../../components/ui/Iconos.jsx'
import { sxBotonContorneado,sxBotonPrimario,} from '../../../styles/estilosBotones.js'

function AccionEstadoVacio({ hayFiltros, limpiarFiltros, onCrear }) {
  if (hayFiltros) {
    return (
      <Button
        variant="outlined"
        onClick={limpiarFiltros}
        sx={sxBotonContorneado}
      >
        Limpiar filtros
      </Button>
    )
  }

  return (
    <Button
      variant="contained"
      startIcon={<IconoMas sx={{ fontSize: 16 }} />}
      onClick={onCrear}
      sx={sxBotonPrimario}
    >
      Crear cartera
    </Button>
  )
}

function ContenidoListaCarteras({carteras,cargando,error,hayFiltros,limpiarFiltros,recargar,onAbrir,onEditar,onInactivar,onCrear,
}) {
  if (cargando) {
    return <Cargando variante="tarjetas" tarjetas={6} />
  }

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={recargar}>
            Reintentar
          </Button>
        }
      >
        {error}
      </Alert>
    )
  }

  if (carteras.length === 0) {
    return (
      <EstadoVacio
        titulo={hayFiltros ? 'Sin resultados' : 'Sin carteras'}
        descripcion={
          hayFiltros
            ? 'Sin resultados con los filtros aplicados.'
            : 'Aún no tienes carteras activas.'
        }
        accion={
          <AccionEstadoVacio
            hayFiltros={hayFiltros}
            limpiarFiltros={limpiarFiltros}
            onCrear={onCrear}
          />
        }
      />
    )
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fill, minmax(min(300px, 100%), 1fr))',
        gap: 2.5,
      }}
    >
      {carteras.map((cartera) => (
        <TarjetaCartera
          key={cartera.id}
          {...cartera}
          onAbrir={() => onAbrir(cartera)}
          onEditar={() => onEditar(cartera)}
          onInactivar={() => onInactivar(cartera)}
        />
      ))}
    </Box>
  )
}

export default ContenidoListaCarteras