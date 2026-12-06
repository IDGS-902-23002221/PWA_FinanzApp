import { Alert, Box, Dialog, DialogContent, Divider, Stack, Typography } from '@mui/material'
import EstadoTicket from '../../soporte/components/EstadoTicket.jsx'
import DialogoTitulo from '../../../components/molecules/DialogoTitulo.jsx'
import ConversacionTicket from '../../soporte/components/ConversacionTicket.jsx'
import FormularioRespuestaTicket from '../../soporte/components/FormularioRespuestaTicket.jsx'
import AccionesTicketAdmin, { CATEGORIAS, PRIORIDADES } from './AccionesTicketAdmin.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { responderTicket } from '../services/adminApi.js'

// fila de dato del ticket
function Dato({ etiqueta, valor }) {
    return (
        <Box>
            <Typography
                variant="caption"
                sx={{ color: 'var(--color-texto-terciario)' }}
            >
                {etiqueta}
            </Typography>
            <Typography variant="body2">{valor}</Typography>
        </Box>
    )
}

export default function DetalleTicketAdmin({
    abierto = false,
    ticket,
    trabajadores,
    cargandoTrabajadores,
    alCerrar,
    alActualizar,
}) {
    if (!ticket) return null

    const cerrado = ticket.estado === 'CERRADO'
    const categoria = CATEGORIAS[ticket.categoria] ?? ticket.categoria
    const prioridad = PRIORIDADES[ticket.prioridad] ?? ticket.prioridad
    const asignado = ticket.asignado || 'Sin asignar'
    const cliente = ticket.cliente || '—'
    const creado = ticket.fechaCreacion ? formatearFecha(ticket.fechaCreacion) : '—'
    const cerradoEn = ticket.fechaCierre ? formatearFecha(ticket.fechaCierre) : '—'

    return (
        <Dialog open={abierto} onClose={alCerrar} fullWidth maxWidth="md">
            <DialogoTitulo alCerrar={alCerrar}>
                <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                >
                    <Typography sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                        #{ticket.idTicket} · {ticket.asunto}
                    </Typography>
                    <EstadoTicket estado={ticket.estado} />
                </Stack>
            </DialogoTitulo>

            <DialogContent dividers>
                <Stack spacing={2}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, minmax(0, 1fr))',
                            },
                            gap: 1.5,
                        }}
                    >
                        <Dato etiqueta="Cliente" valor={cliente} />
                        <Dato etiqueta="Asignado" valor={asignado} />
                        <Dato etiqueta="Categoría" valor={categoria} />
                        <Dato etiqueta="Prioridad" valor={prioridad} />
                        <Dato etiqueta="Creado" valor={creado} />
                        <Dato etiqueta="Cerrado" valor={cerradoEn} />
                    </Box>

                    <Typography variant="body1">{ticket.descripcion}</Typography>

                    <Divider sx={{ borderColor: 'var(--color-borde)' }} />

                    <Typography variant="h3">Conversación</Typography>

                    <ConversacionTicket respuestas={ticket.respuestas ?? []} />

                    {cerrado ? (
                        <Alert severity="info">
                            Este ticket está cerrado: solo se puede consultar.
                        </Alert>
                    ) : (
                        <>
                            <FormularioRespuestaTicket
                                etiqueta="Responder al cliente"
                                alEnviar={async (texto) => {
                                    await responderTicket(ticket.idTicket, texto)
                                }}
                                alEnviado={alActualizar}
                            />

                            <Divider sx={{ borderColor: 'var(--color-borde)' }} />

                            <AccionesTicketAdmin
                                key={ticket.idTicket}
                                ticket={ticket}
                                trabajadores={trabajadores}
                                cargandoTrabajadores={cargandoTrabajadores}
                                alActualizar={alActualizar}
                            />
                        </>
                    )}
                </Stack>
            </DialogContent>
        </Dialog>
    )
}