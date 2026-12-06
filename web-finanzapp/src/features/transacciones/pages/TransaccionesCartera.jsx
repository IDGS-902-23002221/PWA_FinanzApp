import { Suspense, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Alert, Box, Pagination, useMediaQuery, useTheme } from '@mui/material'
import Cargando from '../../../components/molecules/Cargando.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import EncabezadoTransacciones from '../components/EncabezadoTransacciones.jsx'
import ListaTransaccionesAdaptable from '../components/ListaTransaccionesAdaptable.jsx'
import useTransaccionesCartera from '../hooks/useTransaccionesCartera.js'
import DialogoEliminarTransaccion from '../components/DialogoEliminarTransaccion.jsx'
import DialogoNuevaTransaccion from '../components/DialogoNuevaTransaccion.jsx'

const TAMANOS_PAGINACION = { true: 'medium', false: 'small' }

function TransaccionesCartera() {
  const { cartera, id, recarga, recargar } = useOutletContext()
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))
  const esHogar = cartera.categoria === 'Hogar'
  const puedeEditar =
    cartera.rol === 'Propietario' && cartera.estatus === 'Activa'

  const { items, paginacion, totales, periodoId, periodos, cargando, error, setPagina, setPeriodoId } =  useTransaccionesCartera(id, { esHogar, recarga })
  const [dialogo, setDialogo] = useState(null)
  const cerrarDialogo = () => setDialogo(null)

  const manejarCambioGuardado = () => {
    cerrarDialogo()
    recargar()
  }

  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <EncabezadoTransacciones
        esHogar={esHogar}
        periodoId={periodoId}
        periodos={periodos}
        onCambiarPeriodo={setPeriodoId}
        totales={totales}
      />

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {cargando && (
        <Box sx={{ mt: 2 }}>
          <Cargando variante="tabla" columnas={6} filas={4} />
        </Box>
      )}

      {!cargando && (
        <ListaTransaccionesAdaptable
          items={items}
          categoriaCartera={cartera.categoria}
          puedeEditar={puedeEditar}
          onEditar={(transaccion) => setDialogo({ tipo: 'editar', transaccion })}
          onEliminar={(transaccion) => setDialogo({ tipo: 'eliminar', transaccion })}
        />
      )}

      {paginacion.totalPaginas > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={paginacion.totalPaginas}
            page={paginacion.pagina ?? 1}
            onChange={(_evento, valor) => setPagina(valor)}
            color="primary"
            size={TAMANOS_PAGINACION[esMovil]}
          />
        </Box>
      )}

      {dialogo && (
        <Suspense fallback={null}>
          {dialogo.tipo === 'editar' && (
            <DialogoNuevaTransaccion
              idCartera={id}
              categoriaCartera={cartera.categoria}
              transaccion={dialogo.transaccion}
              onCerrar={cerrarDialogo}
              onGuardada={manejarCambioGuardado}
            />
          )}

          {dialogo.tipo === 'eliminar' && (
            <DialogoEliminarTransaccion
              transaccion={dialogo.transaccion}
              onCerrar={cerrarDialogo}
              onEliminada={manejarCambioGuardado}
            />
          )}
        </Suspense>
      )}
    </Tarjeta>
  )
}

export default TransaccionesCartera
