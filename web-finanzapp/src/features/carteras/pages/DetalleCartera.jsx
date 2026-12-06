import { Suspense, useState } from 'react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Stack } from '@mui/material'
import useCarteraDetalle from '../hooks/useCarteraDetalle.js'
import { IconoFlechaIzquierda } from '../../../components/ui/Iconos.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import DialogoNuevaTransaccion from '../../transacciones/components/DialogoNuevaTransaccion.jsx'
import EncabezadoDetalleCartera from '../components/EncabezadoDetalleCartera.jsx'
import PestanasDetalleCartera from '../components/PestanasDetalleCartera.jsx'

function DetalleCartera() {
  const { id } = useParams()
  const navegar = useNavigate()
  const location = useLocation()
  const [modalAbierto, setModalAbierto] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const [periodoId, setPeriodoId] = useState('')
  const { cartera, cargando, error } = useCarteraDetalle(id, { recarga, periodoId })

  if (cargando) {
    return <Cargando variante="detalle" tarjetas={3} />
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  if (!cartera) {
    return <Alert severity="info">Cartera no disponible.</Alert>
  }

  const segmento = location.pathname.split('/').pop()
  const recargar = () => setRecarga((n) => n + 1)

  return (
    <Stack spacing={3}>
      <Button
        size="small"
        startIcon={<IconoFlechaIzquierda sx={{ fontSize: 16 }} />}
        onClick={() => navegar('/carteras')}
        sx={{
          alignSelf: 'flex-start',
          px: 0,
          color: 'var(--color-texto-secundario)',
          fontWeight: 600,
        }}
      >
        Volver a carteras
      </Button>

      <EncabezadoDetalleCartera
        cartera={cartera}
        onNuevaTransaccion={() => setModalAbierto(true)}
      />

      <PestanasDetalleCartera
        categoria={cartera.categoria}
        segmento={segmento}
        onCambiar={(valor) => navegar(`/carteras/${id}/${valor}`)}
      />

      <Outlet
        context={{
          cartera,
          id,
          recarga,
          recargar,
          periodoId,
          setPeriodoId,
        }}
      />

      {modalAbierto && (
        <Suspense fallback={null}>
          <DialogoNuevaTransaccion
            idCartera={id}
            onCerrar={() => setModalAbierto(false)}
            onGuardada={() => {
              setModalAbierto(false)
              recargar()
            }}
          />
        </Suspense>
      )}
    </Stack>
  )
}

export default DetalleCartera
