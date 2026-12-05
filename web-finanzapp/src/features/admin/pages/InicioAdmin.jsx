import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import useMetricasAdmin from '../hooks/useMetricasAdmin.js'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'

export default function InicioAdmin() {
  const { metricas, cargando, error } = useMetricasAdmin()

  if (cargando) return <Cargando variante="tarjetas" tarjetas={5} />
  if (error) return <Alert severity="error">{error}</Alert>
  if (!metricas) return <Alert severity="info">No hay métricas disponibles.</Alert>

  const { clientes, trabajadores, tickets } = metricas
  const pendientes = tickets.abiertos + tickets.enProceso

  return (
    <Stack spacing={3}>
      <EncabezadoPagina titulo="Inicio" descripcion="Resumen del uso de la plataforma y de la capacidad de soporte." />
      <Box>
        <Typography variant="h2" sx={{ mb: 1.5 }}>Clientes</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
          <TarjetaIndicador etiqueta="Total de clientes" valor={clientes.total} />
          <TarjetaIndicador etiqueta="Clientes activos" valor={clientes.activos} />
          <TarjetaIndicador etiqueta="Clientes inactivos" valor={clientes.inactivos} />
        </Box>
      </Box>
      <Box>
        <Typography variant="h2" sx={{ mb: 1.5 }}>Soporte</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2 }}>
          <TarjetaIndicador etiqueta="Trabajadores activos" valor={trabajadores.activos} />
          <TarjetaIndicador etiqueta="Tickets totales" valor={tickets.total} />
          <TarjetaIndicador etiqueta="Pendientes" valor={pendientes} />
          <TarjetaIndicador etiqueta="Cerrados" valor={tickets.cerrados} />
        </Box>
      </Box>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
        <Button component={RouterLink} to="/admin/monitoreo" variant="outlined">Ver monitoreo</Button>
        <Button component={RouterLink} to="/admin/tickets" variant="outlined">Ir a soporte</Button>
      </Stack>
    </Stack>
  )
}
