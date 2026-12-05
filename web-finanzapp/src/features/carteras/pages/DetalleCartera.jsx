import { useState } from 'react'
import { Outlet, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Stack } from '@mui/material'
import useCarteraDetalle from '../hooks/useCarteraDetalle.js'
import EncabezadoDetalleCartera from '../components/EncabezadoDetalleCartera.jsx'
import { IconoFlechaIzquierda } from '../../../components/ui/Iconos.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'

function DetalleCartera() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [recarga, setRecarga] = useState(0)
  const [periodoId, setPeriodoId] = useState('')

  const { cartera, cargando, error } = useCarteraDetalle(id, { recarga, periodoId,})

  if (cargando) {
    return <Cargando variante="detalle" tarjetas={3} /> }
  if (error) {
    return <Alert severity="error">{error}</Alert>}
  if (!cartera) {
    return <Alert severity="info">Cartera no disponible.</Alert>
  }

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
      <EncabezadoDetalleCartera cartera={cartera} />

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
    </Stack>
  )
}
export default DetalleCartera