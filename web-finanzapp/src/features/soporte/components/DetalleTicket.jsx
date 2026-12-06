import { useState } from 'react'
import { Alert, Dialog, DialogActions, DialogContent, Divider, Stack, Typography } from '@mui/material'
import EstadoTicket from './EstadoTicket.jsx'
import DialogoTitulo from '../../../components/molecules/DialogoTitulo.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { responderTicket } from '../services/soporteApi.js'
import ConversacionTicket from './ConversacionTicket.jsx'
import FormularioRespuestaTicket from './FormularioRespuestaTicket.jsx'

const CERRADOS = ['CERRADO']


export default function DetalleTicket({ abierto = false, alCerrar, ticket,  alEditar, alEliminar,  alResponder}) {
  const [respuestas, setRespuestas] = useState(ticket?.respuestas ?? [])

  if (!ticket) return null

  const cerrado = CERRADOS.includes(ticket.estado)
  const puedeModificar = ticket.estado === 'ABIERTO'

  const titulo = `#${ticket.idTicket} · ${ticket.asunto}`
  const creado = ticket.fechaCreacion ? `Creado el ${formatearFecha(ticket.fechaCreacion)}` : '' 
  const fechaCierre = ticket.fechaCierre ? ` · Cerrado el ${formatearFecha(ticket.fechaCierre)}` : ''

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

          <ConversacionTicket respuestas={respuestas} />

          {!cerrado && (
            <FormularioRespuestaTicket
                alEnviar={async (texto) => {
                    const respuesta = await responderTicket(ticket.idTicket, texto)
                    setRespuestas((actuales) => [...actuales, respuesta])
                }}
                alEnviado={alResponder}
            />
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