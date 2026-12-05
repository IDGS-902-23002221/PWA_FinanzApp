import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { Alert, Box, Button, DialogContentText, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { eliminarColaborador, salirCartera } from '../services/colaboradoresApi.js'
import { IconoPersonas } from '../../../components/ui/Iconos.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import FilaContribuyente from '../components/FilaContribuyente.jsx'

function ColaboradoresCartera() {
  const { cartera, id, recargar } = useOutletContext()
  const navegar = useNavigate()
  const [porEliminar, setPorEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [confirmarSalida, setConfirmarSalida] = useState(false)
  const [saliendo, setSaliendo] = useState(false)
  const [error, setError] = useState('')

  const colaboradores = cartera.colaboradores ?? []
  const esPropietario = cartera.rol === 'Propietario'
  const puedeEliminar = esPropietario && cartera.estatus === 'Activa'
  const puedeSalir = !esPropietario && cartera.estatus === 'Activa'

  const eliminar = async () => {
    setEliminando(true)
    setError('')
    try {
      await eliminarColaborador(id, porEliminar.idUsuario)
      setPorEliminar(null)
      recargar()
    } catch (err) {
      setError(err.message)
    } finally {
      setEliminando(false)
    }
  }

  const salir = async () => {
    setSaliendo(true)
    setError('')
    try {
      await salirCartera(id)
      navegar('/carteras')
    } catch (err) {
      setError(err.message)
      setSaliendo(false)
    }
  }

  return (
    <Tarjeta sx={{ p: 2.5 }}>
      <Stack spacing={2.5}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Contribuyentes
            </Typography>
            <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
              Personas con acceso a esta cartera.
            </Typography>
          </Box>
          {puedeSalir && (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setConfirmarSalida(true)}
            >
              Salir de la cartera
            </Button>
          )}
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        {colaboradores.length === 0 && (
          <EstadoVacio
            Icono={IconoPersonas}
            titulo="Sin contribuyentes todavía"
            descripcion="Invita a alguien con el código QR para que registre movimientos en esta cartera."
          />
        )}

        {colaboradores.length > 0 && (
          <Stack spacing={1.5}>
            {colaboradores.map((persona) => (
              <FilaContribuyente
                key={persona.idUsuario}
                persona={persona}
                puedeEliminar={puedeEliminar}
                onEliminar={setPorEliminar}
              />
            ))}
          </Stack>
        )}
      </Stack>

      <DialogoBase
        abierto={confirmarSalida}
        onCerrar={() => setConfirmarSalida(false)}
        titulo="Salir de la cartera"
        acciones={
          <>
            <Button onClick={() => setConfirmarSalida(false)} disabled={saliendo}>
              Cancelar
            </Button>
            <Button onClick={salir} color="error" variant="contained" disabled={saliendo}>
              {saliendo ? 'Saliendo…' : 'Salir'}
            </Button>
          </>
        }
      >
        <DialogContentText>
          ¿Deseas salir de esta cartera? Dejarás de tener acceso, pero tus
          transacciones se conservarán.
        </DialogContentText>
      </DialogoBase>

      <DialogoBase
        abierto={Boolean(porEliminar)}
        onCerrar={() => setPorEliminar(null)}
        titulo="Eliminar contribuyente"
        acciones={
          <>
            <Button onClick={() => setPorEliminar(null)} disabled={eliminando}>
              Cancelar
            </Button>
            <Button onClick={eliminar} color="error" variant="contained" disabled={eliminando}>
              {eliminando ? 'Eliminando…' : 'Eliminar'}
            </Button>
          </>
        }
      >
        <DialogContentText>
          ¿Deseas eliminar a {porEliminar?.nombre} de esta cartera? Perderá el
          acceso, pero sus transacciones se conservarán.
        </DialogContentText>
      </DialogoBase>
    </Tarjeta>
  )
}

export default ColaboradoresCartera
