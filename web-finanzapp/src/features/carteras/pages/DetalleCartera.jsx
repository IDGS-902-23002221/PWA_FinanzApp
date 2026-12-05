import { Suspense, useState } from 'react'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Alert, Box, Button, Chip, Stack, Tab, Tabs, Typography } from '@mui/material'
import useCarteraDetalle from '../hooks/useCarteraDetalle.js'
import { IconoFlechaIzquierda } from '../../../components/ui/Iconos.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import { aparienciaCategoria } from '../utils/aparienciaCategoria.js'
import DialogoNuevaTransaccion from '../../transacciones/components/DialogoNuevaTransaccion.jsx'

const SECCIONES = [
  { valor: 'resumen', etiqueta: 'Resumen' },
  { valor: 'transacciones', etiqueta: 'Transacciones' },
  { valor: 'contribuyentes', etiqueta: 'Contribuyentes' },
  { valor: 'invitacion', etiqueta: 'Invitación QR' },
  { valor: 'pagos', etiqueta: 'Pagos recurrentes' },
  { valor: 'cierre', etiqueta: 'Cierre y balance' },
]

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

  const sinPagos = cartera.categoria === 'Viaje' || cartera.categoria === 'Evento'
  const esHogar = cartera.categoria === 'Hogar'
  const secciones = SECCIONES.filter(
    (s) => (s.valor !== 'pagos' || !sinPagos) && (s.valor !== 'cierre' || !esHogar),
  )
  const segmento = location.pathname.split('/').pop()
  const seccion = secciones.some((s) => s.valor === segmento) ? segmento : 'resumen'
  const recargar = () => setRecarga((n) => n + 1)
  const apariencia = aparienciaCategoria(cartera.categoria)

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

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: apariencia.fondo,
            color: apariencia.icono,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <apariencia.Icono sx={{ fontSize: 22 }} />
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant="h1">{cartera.nombre}</Typography>
          <Chip
            label={cartera.categoria}
            size="small"
            sx={{
              alignSelf: 'flex-start',
              backgroundColor: 'var(--color-superficie-suave)',
              color: 'var(--color-texto-secundario)',
              fontWeight: 700,
            }}
          />
          {cartera.administrador && (
            <Typography
              sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}
            >
              Administrada por {cartera.administrador}
            </Typography>
          )}
        </Box>

        <Button
          variant="contained"
          onClick={() => setModalAbierto(true)}
          disabled={cartera.estatus !== 'Activa'}
          sx={{
            ml: { xs: 0, sm: 'auto' },
            width: { xs: '100%', sm: 'auto' },
          }}
        >
          Registrar transacción
        </Button>
      </Box>

      <Tabs
        value={seccion}
        onChange={(_evento, valor) => navegar(`/carteras/${id}/${valor}`)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ borderBottom: '1px solid var(--color-borde)' }}
      >
        {secciones.map((item) => (
          <Tab key={item.valor} value={item.valor} label={item.etiqueta} />
        ))}
      </Tabs>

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
