import { useState } from 'react'
import { Alert, Box, Dialog, DialogActions, DialogContent, Divider, Stack, Typography} from '@mui/material'
import EstadoTicket from './EstadoTicket.jsx'
import DialogoTitulo from '../../../components/molecules/DialogoTitulo.jsx'
import IconoAvatar from '../../../components/atoms/IconoAvatar.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { responderTicket } from '../services/soporteApi.js'

const CERRADOS = ['CERRADO']

function Respuesta({ respuesta}){
    const autor = respuesta.autor ?? 'Soporte'
    const fecha = respuesta.fechaCreacion ? formatearFecha(respuesta.fechaCreacion) : ''

    return(
        <Box
        sx={{
            p: 2,
            border: '1px solid var(--color-borde)',
            borderRadius: 'var(--radio-md)',
            backgroundColor: 'var(--color-superficie-suave)',
        }}
        >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 1 }}>
                <IconoAvatar
                iniciales={respuesta.iniciales}
                nombre={autor}
                tamano={28}                
                />
                <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>
                        {autor}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{ color: 'var(--color-texto-terciario)' }}
                    >
                        {fecha}
                    </Typography>
                </Box>
            </Stack>

            <Typography variant="body1">{respuesta.mensaje}</Typography>
        </Box>
    )
}

export default function DetalleTicket({ abierto = false, alCerrar, ticket,  alEditar, alEliminar,  alResponder}) {
  const [respuestas, setRespuestas] = useState(ticket?.respuestas ?? [])
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState('')

  if (!ticket) return null

  const cerrado = CERRADOS.includes(ticket.estado)
  const puedeModificar = ticket.estado === 'ABIERTO'

  const titulo = `#${ticket.idTicket} · ${ticket.asunto}`
  const creado = ticket.fechaCreacion ? `Creado el ${formatearFecha(ticket.fechaCreacion)}` : '' 
  const fechaCierre = ticket.fechaCierre ? ` · Cerrado el ${formatearFecha(ticket.fechaCierre)}` : ''

  async function enviarRespuesta(evento) {
    evento.preventDefault()
    const texto = mensaje.trim()

    if (!texto) {
      setErrorEnvio('Escribe tu respuesta.')
      return
    }

    setEnviando(true)
    setErrorEnvio('')

    try {
      const respuesta = await responderTicket(ticket.idTicket, texto)
      setRespuestas((actuales) => [...actuales, respuesta])
      setMensaje('')
      alResponder?.()
    } catch (fallo) {
      setErrorEnvio(fallo.message)
    } finally {
      setEnviando(false)
    }
  }

  function cambiarMensaje(evento) {
    setMensaje(evento.target.value)
    setErrorEnvio('')
  }

  return (
    <Dialog open={abierto} onClose={alCerrar} fullWidth maxWidth="sm">
      <DialogoTitulo alCerrar={alCerrar}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
            {titulo}
          </Typography>
          <EstadoTicket estado={ticket.estado} />
        </Stack>
      </DialogoTitulo>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}
          >
            {creado}
            {fechaCierre}
          </Typography>

          {cerrado && (
            <Alert severity="info">
              Este reporte ya está cerrado: solo se puede consultar.
            </Alert>
          )}

          <Typography variant="body1">{ticket.descripcion}</Typography>

          <Divider sx={{ borderColor: 'var(--color-borde)' }} />

          <Typography variant="h3">Conversación</Typography>

          {respuestas.length === 0 ? (
            <Box
              sx={{ p: 2, border: '1px dashed var(--color-borde)', borderRadius: 'var(--radio-md)'}}
            >
              <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}
              >
                Todavía no hay respuestas para este reporte.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {respuestas.map((respuesta) => (
                <Respuesta key={respuesta.idRespuesta} respuesta={respuesta}
                />
              ))}
            </Stack>
          )}

          {!cerrado && (
            <Box component="form" noValidate onSubmit={enviarRespuesta} sx={{ mt: 2 }}>
              <CampoTexto
                label="Responder al soporte"
                size="small"
                multiline
                minRows={2}
                value={mensaje}
                onChange={cambiarMensaje}
                disabled={enviando}
                error={Boolean(errorEnvio)}
                helperText={errorEnvio}
              />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <BotonAccion type="submit" size="small" cargando={enviando} textoCargando="Enviando..." disabled={!mensaje.trim()}
                >
                  Responder
                </BotonAccion>
              </Box>
            </Box>
          )}
        </Stack>
      </DialogContent>

      {puedeModificar && (alEditar || alEliminar) && (
        <DialogActions>
          {alEditar && (
            <BotonAccion variant="text" onClick={() => alEditar(ticket)}>
              Editar
            </BotonAccion>
          )}
          {alEliminar && (
            <BotonAccion variant="text" color="error" onClick={() => alEliminar(ticket)}>
              Eliminar
            </BotonAccion>
          )}
        </DialogActions>
      )}
    </Dialog>
  )
}