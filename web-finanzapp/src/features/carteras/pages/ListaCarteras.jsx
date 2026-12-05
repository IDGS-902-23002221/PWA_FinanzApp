import { Suspense, lazy, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Stack } from '@mui/material'
import FiltrosCarteras from '../components/FiltrosCarteras.jsx'
import ContenidoListaCarteras from '../components/ContenidoListaCarteras.jsx'
import useCarteras from '../hooks/useCarteras.js'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import { IconoMas } from '../../../components/ui/Iconos.jsx'
import { sxBotonPrimario } from '../../../styles/estilosBotones.js'

const DialogoNuevaCartera = lazy(() => import('../components/DialogoNuevaCartera.jsx'),)
const DialogoInactivarCartera = lazy(() => import('../components/DialogoInactivarCartera.jsx'),)

function ListaCarteras() {
  const navegar = useNavigate()
  const { carteras,filtros,texto, setTexto, totales, cargando, error, hayFiltros, cambiarFiltro, alternarRol, alternarEstado, limpiarFiltros,recargar, } = useCarteras()
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [porInactivar, setPorInactivar] = useState(null)

  const manejarCreada = () => { setDialogoAbierto(false)
    limpiarFiltros()
    recargar()
  }
  const manejarEditada = () => {setEditando(null)
    recargar()
  }
  const manejarInactivada = () => {setPorInactivar(null)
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
        <ContenidoListaCarteras
          carteras={carteras}
          cargando={cargando}
          error={error}
          hayFiltros={hayFiltros}
          limpiarFiltros={limpiarFiltros}
          recargar={recargar}
          onAbrir={(cartera) => navegar(`/carteras/${cartera.id}`)}
          onEditar={setEditando}
          onInactivar={setPorInactivar}
          onCrear={() => setDialogoAbierto(true)}
        />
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