import { Alert, Button } from '@mui/material'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import { IconoMas } from '../../../components/ui/Iconos.jsx'
import { sxBotonPanel } from '../../../styles/estilosBotones.js'
import TablaPagos from './TablaPagos.jsx'
import TarjetasPagos from './TarjetasPagos.jsx'

export default function ContenidoPagos({ pagos,categorias,cargando,error, esMovil, esPropietario, hoy,
  marcandoId,onMarcar,onEditar,onEliminar,onReintentar,onCrear,
}) {
  const nombreCategoria = (categoriaId) => {
    const categoria = categorias.find(
      (opcion) => opcion.idCategoria === categoriaId,
    )

    if (!categoria) return 'Sin categoría'
    return categoria.nombre
  }

  const propsLista = { pagos, esPropietario, nombreCategoria,  hoy,  marcandoId, onMarcar, onEditar, onEliminar, onReintentar, onCrear }
  let contenido

  if (cargando) {
    contenido = <Cargando variante="tabla" columnas={6} filas={4} />
  } else if (error) {
    contenido = (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onReintentar}>
            Reintentar
          </Button>
        }
      >
        {error}
      </Alert>
    )
  } else if (pagos.length === 0) {
    let accionVacia = null

    if (esPropietario) {
      accionVacia = (
        <Button
          variant="contained"
          startIcon={<IconoMas sx={{ fontSize: 16 }} />}
          onClick={onCrear}
          sx={sxBotonPanel}
        >
          Registrar el primero
        </Button>
      )
    }

    contenido = (
      <EstadoVacio
        titulo="Sin pagos recurrentes"
        descripcion="Aún no hay pagos recurrentes en esta cartera."
        accion={accionVacia}
      />
    )
  } else if (esMovil) {
    contenido = <TarjetasPagos {...propsLista} />
  } else {
    contenido = <TablaPagos {...propsLista} />
  }

  return contenido
}
