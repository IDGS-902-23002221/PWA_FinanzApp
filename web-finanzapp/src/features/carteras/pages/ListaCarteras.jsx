import { Suspense, lazy, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Stack } from '@mui/material'
import TarjetaCartera from '../components/TarjetaCartera.jsx'
import FiltrosCarteras from '../components/FiltrosCarteras.jsx'
import useCarteras from '../hooks/useCarteras.js'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import { IconoMas } from '../../../components/ui/Iconos.jsx'
import { sxBotonContorneado, sxBotonPrimario } from '../../../styles/estilosBotones.js'

const DialogoNuevaCartera = lazy(() => import('../components/DialogoNuevaCartera.jsx'))
const DialogoInactivarCartera = lazy(  () => import('../components/DialogoInactivarCartera.jsx'),)

function ListaCarteras() {
  const navegar = useNavigate()
  const { carteras,filtros,texto, setTexto,totales,cargando,error, hayFiltros,cambiarFiltro, alternarRol,alternarEstado,limpiarFiltros,recargar,} = useCarteras()
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [porInactivar, setPorInactivar] = useState(null)

  const manejarCreada = () => { setDialogoAbierto(false)
    limpiarFiltros()
    recargar()
  }
  const manejarEditada = () => { setEditando(null)
    recargar()
  }

  const manejarInactivada = () => { setPorInactivar(null)
    recargar()
  }

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Carteras"
        descripcion="Administra las carteras que creaste y consulta aquellas en las que participas como contribuyente."
      >
        <Button
          variant="contained"
          startIcon={<IconoMas sx={{ fontSize: 16 }} />}
          onClick={() => setDialogoAbierto(true)}
          sx={sxBotonPrimario}
        >
          Nueva cartera
        </Button>
      </EncabezadoPagina>

      <FiltrosCarteras
        filtros={filtros}
        texto={texto}
        totales={totales}
        hayFiltros={hayFiltros}
        onTexto={setTexto}
        onCambiarTipo={(tipo) => cambiarFiltro({ tipo })}
        onAlternarRol={alternarRol}
        onAlternarEstado={alternarEstado}
        onLimpiar={limpiarFiltros}
      />

      <Stack spacing={2.5}>
        {cargando ? (
          <Cargando variante="tarjetas" tarjetas={6} />
        ) : error ? (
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
        ) : carteras.length === 0 ? (
          <EstadoVacio
            titulo={hayFiltros ? 'Sin resultados' : 'Sin carteras'}
            descripcion={
              hayFiltros
                ? 'Sin resultados con los filtros aplicados.'
                : 'Aún no tienes carteras activas.'
            }
            accion={
              hayFiltros ? (
                <Button variant="outlined" onClick={limpiarFiltros} sx={sxBotonContorneado}>
                  Limpiar filtros
                </Button>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<IconoMas sx={{ fontSize: 16 }} />}
                  onClick={() => setDialogoAbierto(true)}
                  sx={sxBotonPrimario}
                >
                  Crear cartera
                </Button>
              )
            }
          />
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))',
              gap: 2.5,
            }}
          >
            {carteras.map((cartera) => (
              <TarjetaCartera
                key={cartera.id}
                {...cartera}
                onAbrir={() => navegar(`/carteras/${cartera.id}`)}
                onEditar={() => setEditando(cartera)}
                onInactivar={() => setPorInactivar(cartera)}
              />
            ))}
          </Box>
        )}
      </Stack>

      {dialogoAbierto && (
        <Suspense fallback={null}>
          <DialogoNuevaCartera
            onCerrar={() => setDialogoAbierto(false)}
            onGuardada={manejarCreada}
          />
        </Suspense>
      )}

      {editando && (
        <Suspense fallback={null}>
          <DialogoNuevaCartera
            cartera={editando}
            onCerrar={() => setEditando(null)}
            onGuardada={manejarEditada}
          />
        </Suspense>
      )}

      {porInactivar && (
        <Suspense fallback={null}>
          <DialogoInactivarCartera
            cartera={porInactivar}
            onCerrar={() => setPorInactivar(null)}
            onInactivada={manejarInactivada}
          />
        </Suspense>
      )}
    </Stack>
  )
}
export default ListaCarteras