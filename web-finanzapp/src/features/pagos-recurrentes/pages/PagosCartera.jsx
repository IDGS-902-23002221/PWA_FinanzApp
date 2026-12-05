import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Alert, Button, Stack, useMediaQuery, useTheme } from '@mui/material'
import { sxBotonPanel } from '../../../styles/estilosBotones.js'
import { marcarPagoHecho } from '../services/pagosApi.js'
import usePagosCartera from '../hooks/usePagosCartera.js'
import ContenidoPagos from '../components/ContenidoPagos.jsx'
import DialogoNuevoPago from '../components/DialogoNuevoPago.jsx'
import DialogoEliminarPago from '../components/DialogoEliminarPago.jsx'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import { IconoMas } from '../../../components/ui/Iconos.jsx'
import { hoyISO, venceHoyOAntes } from '../../../utils/fechas.js'

function PagosCartera() {
  const { cartera, id } = useOutletContext()
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))
  const { pagos, categorias, cargando, error, recarga, recargar } = usePagosCartera(id)
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)
  const [marcandoId, setMarcandoId] = useState(null)
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [recargaRecordatorioCerrado, setRecargaRecordatorioCerrado] = useState(null)
  const esPropietario = cartera?.rol === 'Propietario'
  const hoy = hoyISO()
  const pagosPorVencer = pagos.filter((pago) => {
    return (
      pago.estado === 'Pendiente' &&
      venceHoyOAntes(pago.proximaEjecucion, hoy)
    )
  })

  const recordatorioVisible =
    pagosPorVencer.length > 0 && recargaRecordatorioCerrado !== recarga

  let mensajeRecordatorio = ''
  if (pagosPorVencer.length === 1) {
    mensajeRecordatorio = `Tienes un pago por vencer: ${pagosPorVencer[0].nombre}.`
  } else if (pagosPorVencer.length > 1) {
    const nombres = pagosPorVencer.map((pago) => pago.nombre).join(', ')
    mensajeRecordatorio = `Tienes ${pagosPorVencer.length} pagos por vencer: ${nombres}.`
  }
  const manejarGuardado = () => { setDialogoAbierto(false)
    setEditando(null)
    recargar()
  }
  const marcarHecho = async (pago) => {
    if (marcandoId != null) return
    setMarcandoId(pago.id)
    setErrorAccion('')
    setAviso('')

    try {
      await marcarPagoHecho(pago.id)
      setAviso(`Pago “${pago.nombre}” marcado como hecho.`)
      recargar()
    } catch (err) {
      setErrorAccion(err.message)
    } finally {
      setMarcandoId(null)
    }
  }

  return (
    <Stack spacing={2.5}>
      <EncabezadoPagina
        titulo="Pagos recurrentes"
        descripcion="Registra los pagos fijos de esta cartera y consulta su próximo vencimiento."
      >
        {esPropietario && (
          <Button
            variant="contained"
            startIcon={<IconoMas sx={{ fontSize: 16 }} />}
            onClick={() => setDialogoAbierto(true)}
            sx={sxBotonPanel}
          >
            Nuevo pago
          </Button>
        )}
      </EncabezadoPagina>

      {recordatorioVisible && (
        <Alert
          severity="warning"
          onClose={() => setRecargaRecordatorioCerrado(recarga)}
        >
          {mensajeRecordatorio} Márcalos como hechos cuando los pagues.
        </Alert>
      )}

      {aviso && (
        <Alert severity="success" onClose={() => setAviso('')}>
          {aviso}
        </Alert>
      )}

      {errorAccion && (
        <Alert severity="error" onClose={() => setErrorAccion('')}>
          {errorAccion}
        </Alert>
      )}

      <ContenidoPagos
        pagos={pagos}
        categorias={categorias}
        cargando={cargando}
        error={error}
        esMovil={esMovil}
        esPropietario={esPropietario}
        hoy={hoy}
        marcandoId={marcandoId}
        onMarcar={marcarHecho}
        onEditar={setEditando}
        onEliminar={setPorEliminar}
        onReintentar={recargar}
        onCrear={() => setDialogoAbierto(true)}
      />

      {dialogoAbierto && (
        <DialogoNuevoPago
          carteraId={id}
          onCerrar={() => setDialogoAbierto(false)}
          onGuardado={manejarGuardado}
        />
      )}

      {editando && (
        <DialogoNuevoPago
          carteraId={id}
          pago={editando}
          onCerrar={() => setEditando(null)}
          onGuardado={manejarGuardado}
        />
      )}

      {porEliminar && (
        <DialogoEliminarPago
          pago={porEliminar}
          onCerrar={() => setPorEliminar(null)}
          onEliminado={() => {
            setPorEliminar(null)
            recargar()
          }}
        />
      )}
    </Stack>
  )
}

export default PagosCartera