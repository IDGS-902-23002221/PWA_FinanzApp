import { useEffect, useRef, useState } from 'react'
import { Alert, Box, Button, Chip, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import useMonitoreoAdmin from '../hooks/useMonitoreoAdmin.js'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando, { FilasTablaCargando } from '../../../components/molecules/Cargando.jsx'

function formatearFecha(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const SLO_DISPONIBILIDAD = 99
const ULTIMO_REGISTRO_MINUTOS = 15
const FILAS_POR_TANDA = 50

function minutosDesde(iso) {
  if (!iso) return null
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return null
  return (Date.now() - fecha.getTime()) / 60000
}

function colorEstatus(estatus) {
  if (estatus >= 500 && estatus < 600) return 'var(--color-error)'
  if (estatus >= 400 && estatus < 500) return 'var(--color-alerta)'
  if (estatus >= 200 && estatus < 300) return 'var(--color-resuelto)'
  return 'var(--color-texto-secundario)'
}

const ESTILOS_METODO = {
  GET: { color: 'var(--color-info)', fondo: 'var(--color-proceso-fondo)' },
  POST: { color: 'var(--color-resuelto)', fondo: 'var(--color-resuelto-fondo)' },
  PUT: { color: 'var(--color-pendiente)', fondo: 'var(--color-pendiente-fondo)' },
  PATCH: { color: 'var(--color-primario)', fondo: 'var(--color-superficie-suave)' },
  DELETE: { color: 'var(--color-error)', fondo: 'var(--color-peligro-fondo)' },
}

function MetodoSolicitud({ metodo }) {
  const estilo = ESTILOS_METODO[metodo] ?? {
    color: 'var(--color-texto-secundario)',
    fondo: 'var(--color-superficie-suave)',
  }

  return (
    <Chip
      size="small"
      label={metodo}
      sx={{
        height: 24,
        fontWeight: 700,
        color: estilo.color,
        backgroundColor: estilo.fondo,
      }}
    />
  )
}

export default function MonitoreoAdmin() {
  const { registros, kpis, cargando, exportando, error, cargar, exportar } = useMonitoreoAdmin()
  const [visibles, setVisibles] = useState(FILAS_POR_TANDA)
  const fin = useRef(null)
  const registrosVisibles = registros.filter(
    (registro) => registro.metodo?.toUpperCase() !== 'OPTIONS',
  )
  const totalFilas = registrosVisibles.length
  const minutosSinRegistros = minutosDesde(kpis?.ultimoRegistroEn)
  const datosDetenidos = minutosSinRegistros !== null && minutosSinRegistros > ULTIMO_REGISTRO_MINUTOS

  useEffect(() => {
    const nodo = fin.current
    if (!nodo || visibles >= totalFilas) return
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        setVisibles((actual) => Math.min(actual + FILAS_POR_TANDA, totalFilas))
      }
    })
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [visibles, totalFilas])

  function actualizar() {
    setVisibles(FILAS_POR_TANDA)
    cargar()
  }

  return (
    <Stack spacing={3}>
      <EncabezadoPagina titulo="Monitoreo" descripcion="Registros reales de acceso: quién entró, a qué ruta, con qué estatus y a qué hora.">
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={actualizar} disabled={cargando}>Actualizar</Button>
          <Button variant="contained" onClick={exportar} disabled={exportando}>{exportando ? 'Exportando…' : 'Exportar CSV (1000)'}</Button>
        </Stack>
      </EncabezadoPagina>
      {error && <Alert severity="error">{error}</Alert>}
      {datosDetenidos && (
        <Alert severity="warning">
          El último registro es de hace {Math.round(minutosSinRegistros)} minutos. El archivo de logs pudo dejar de escribirse: revise el espacio en disco del servidor.
        </Alert>
      )}
      {kpis && kpis.total > 0 && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' }, gap: 2 }}>
          <TarjetaIndicador etiqueta="DISPONIBILIDAD" valor={`${kpis.disponibilidad}%`} destacada={kpis.disponibilidad < SLO_DISPONIBILIDAD} />
          <TarjetaIndicador etiqueta="LATENCIA P95" valor={`${kpis.latenciaP95Ms} ms`} />
          <TarjetaIndicador etiqueta="PETICIONES" valor={kpis.total} />
          <TarjetaIndicador etiqueta="ERRORES 5XX" valor={kpis.errores5xx} destacada={kpis.errores5xx > 0} />
          <TarjetaIndicador etiqueta="USUARIOS" valor={kpis.usuariosUnicos} />
        </Box>
      )}
      {cargando ? (
        <Cargando variante="tabla" columnas={6} filas={4} />
      ) : registrosVisibles.length === 0 ? (
        <Alert severity="info">No hay solicitudes de API para mostrar.</Alert>
      ) : (
        <Paper elevation={0} sx={{ border: '1px solid var(--color-borde)', overflow: 'auto' }}>
          <Table size="small" sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell>Fecha y hora</TableCell>
                <TableCell>Estatus</TableCell>
                <TableCell>Método</TableCell>
                <TableCell>Ruta</TableCell>
                <TableCell>Usuario</TableCell>
                <TableCell align="right">Duración</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cargando && <FilasTablaCargando filas={4} columnas={6} />}
              {registrosVisibles.slice(0, visibles).map((registro, indice) => (
                <TableRow key={`${registro.fechaHora}-${indice}`}>
                  <TableCell>{formatearFecha(registro.fechaHora)}</TableCell>
                  <TableCell>
                    <Typography component="span" sx={{ fontWeight: 700, color: colorEstatus(registro.estatus) }}>{registro.estatus}</Typography>
                  </TableCell>
                  <TableCell><MetodoSolicitud metodo={registro.metodo} /></TableCell>
                  <TableCell>{registro.ruta}</TableCell>
                  <TableCell>{registro.usuario}</TableCell>
                  <TableCell align="right">{registro.duracionMs} ms</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {visibles < totalFilas && (
            <Box ref={fin} sx={{ py: 1, textAlign: 'center' }}>
              <Typography sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
                Mostrando {visibles} de {totalFilas}
              </Typography>
            </Box>
          )}
        </Paper>
      )}
    </Stack>
  )
}
