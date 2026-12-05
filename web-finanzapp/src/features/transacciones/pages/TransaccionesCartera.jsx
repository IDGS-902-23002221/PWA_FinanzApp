import { Suspense, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {Alert, Box,Chip, MenuItem,Pagination,Stack,TextField, Typography,useMediaQuery,useTheme,} from '@mui/material'
import { formatearMonto } from '../../../utils/formato.js'
import Cargando from '../../../components/molecules/Cargando.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import TarjetasTransacciones from '../components/TarjetasTransacciones.jsx'
import TablaTransacciones from '../components/TablaTransacciones.jsx'
import useTransaccionesCartera from '../hooks/useTransaccionesCartera.js'
import DialogoEliminarTransaccion from '../components/DialogoEliminarTransaccion.jsx'
import DialogoNuevaTransaccion from '../components/DialogoNuevaTransaccion.jsx'

function TransaccionesCartera() {
  const { cartera, id, recarga, recargar } = useOutletContext()
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))

  const esHogar = cartera.categoria === 'Hogar'
  const puedeEditar =
    cartera.rol === 'Propietario' && cartera.estatus === 'Activa'

  const { items, paginacion, totales, periodoId, periodos, cargando, error, setPagina, setPeriodoId } =
    useTransaccionesCartera(id, { esHogar, recarga })

  const [dialogo, setDialogo] = useState(null)

  const cerrarDialogo = () => setDialogo(null)

  const manejarGuardada = () => {
    cerrarDialogo()
    recargar()
  }

  const manejarEliminada = () => {
    cerrarDialogo()
    recargar()
  }

  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          justifyContent: 'space-between',
          alignItems: { sm: 'center' },
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Transacciones
        </Typography>

        {esHogar && (
          <TextField
            size="small"
            select
            label="Periodo"
            value={periodoId}
            onChange={(evento) => setPeriodoId(evento.target.value)}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="">Todos los periodos</MenuItem>
            {periodos.map((periodo) => (
              <MenuItem
                key={periodo.idPeriodo}
                value={String(periodo.idPeriodo)}
              >
                {periodo.nombre}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{ mt: 2, flexWrap: 'wrap' }}
      >
        <Chip
          label={`Ingresos: ${formatearMonto(totales.totalIngresos)}`}
          sx={{
            backgroundColor: 'var(--color-superficie-suave)',
            color: 'var(--color-exito)',
            fontWeight: 700,
          }}
        />
        <Chip
          label={`Gastos: ${formatearMonto(totales.totalGastos)}`}
          sx={{
            backgroundColor: 'var(--color-seleccion)',
            color: 'var(--color-error)',
            fontWeight: 700,
          }}
        />
        <Chip
          label={`Balance: ${formatearMonto(totales.balance)}`}
          sx={{
            backgroundColor: 'var(--color-superficie)',
            border: '1px solid var(--color-borde)',
            fontWeight: 700,
          }}
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <Box sx={{ mt: 2 }}>
          <Cargando variante="tabla" columnas={6} filas={4} />
        </Box>
      ) : esMovil ? (
        <TarjetasTransacciones
          items={items}
          puedeEditar={puedeEditar}
          onEditar={(transaccion) =>
            setDialogo({ tipo: 'editar', transaccion })
          }
          onEliminar={(transaccion) =>
            setDialogo({ tipo: 'eliminar', transaccion })
          }
        />
      ) : (
        <TablaTransacciones
          items={items}
          categoriaCartera={cartera.categoria}
          puedeEditar={puedeEditar}
          onEditar={(transaccion) =>
            setDialogo({ tipo: 'editar', transaccion })
          }
          onEliminar={(transaccion) =>
            setDialogo({ tipo: 'eliminar', transaccion })
          }
        />
      )}

      {paginacion.totalPaginas > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={paginacion.totalPaginas}
            page={paginacion.pagina ?? 1}
            onChange={(_evento, valor) => setPagina(valor)}
            color="primary"
            size={esMovil ? 'medium' : 'small'}
          />
        </Box>
      )}

      {dialogo && (
        <Suspense fallback={null}>
          {dialogo.tipo === 'editar' ? (
            <DialogoNuevaTransaccion
              idCartera={id}
              categoriaCartera={cartera.categoria}
              transaccion={dialogo.transaccion}
              onCerrar={cerrarDialogo}
              onGuardada={manejarGuardada}
            />
          ) : (
            <DialogoEliminarTransaccion
              transaccion={dialogo.transaccion}
              onCerrar={cerrarDialogo}
              onEliminada={manejarEliminada}
            />
          )}
        </Suspense>
      )}
    </Tarjeta>
  )
}

export default TransaccionesCartera
