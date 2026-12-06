import { Box, ButtonBase, Chip, Stack, Typography } from '@mui/material'
import EstadoTicket from '../../soporte/components/EstadoTicket.jsx'
import { IconoFlechaDerecha } from '../../../components/ui/Iconos.jsx'
import { formatearFecha } from '../../../utils/formato.js'

// Etiquetas legibles para categoria y prioridad.
const CATEGORIAS = {
    GENERAL: 'General',
    CUENTA: 'Cuenta',
    CARTERA: 'Cartera',
    PAGOS: 'Pagos',
    ERROR: 'Error',
    OTRO: 'Otro',
}

const PRIORIDADES = {
    BAJA: 'Baja',
    MEDIA: 'Media',
    ALTA: 'Alta',
    URGENTE: 'Urgente',
}

export default function TarjetasTicketsAdmin({tickets, seleccionadoId, onAbrir}){
    return(
         <Stack spacing={1.25}>
            {tickets.map((ticket) => {
                const categoria = CATEGORIAS[ticket.categoria] ?? ticket.categoria
                const prioridad = PRIORIDADES[ticket.prioridad] ?? ticket.prioridad
                const asignado = ticket.asignado || 'Sin asignar'
                const fecha = formatearFecha(ticket.fechaCreacion)
                const seleccionado = ticket.idTicket === seleccionadoId

                // estilos que cambian cuando la tarjeta esta seleccionada
                const colorBorde = seleccionado ? 'var(--color-primario)' : 'var(--color-borde)'
                const fondo = seleccionado ? 'var(--color-superficie-suave)' : 'var(--color-superficie)'

                return (
                    <ButtonBase
                        key={ticket.idTicket}
                        onClick={() => onAbrir(ticket.idTicket)}
                        aria-label={`Abrir el ticket ${ticket.idTicket}: ${ticket.asunto}`}
                        sx={{
                            display: 'block',
                            width: '100%',
                            p: 2,
                            textAlign: 'left',
                            border: '1px solid',
                            borderColor: colorBorde,
                            borderRadius: 'var(--radio-md)',
                            backgroundColor: fondo,
                            transition: 'background-color 120ms ease, border-color 120ms ease',
                            '&:hover': {
                                backgroundColor: 'var(--color-superficie-suave)',
                                borderColor: 'var(--color-borde-fuerte)',
                            },
                        }}
                    >
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    useFlexGap
                                    sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                                >
                                    <Typography sx={{ fontWeight: 700 }}>
                                        #{ticket.idTicket}
                                    </Typography>
                                    <EstadoTicket estado={ticket.estado} />
                                </Stack>

                                <Typography noWrap sx={{ mt: 0.5, fontWeight: 700, lineHeight: 1.3 }}
                                >
                                    {ticket.asunto}
                                </Typography>

                                <Typography noWrap 
                                sx={{
                                        mt: 0.25,
                                        fontSize: '0.8125rem',
                                        color: 'var(--color-texto-terciario)',
                                    }}
                                >
                                    {ticket.cliente || '—'}
                                </Typography>

                                <Stack
                                    direction="row"
                                    spacing={1}
                                    useFlexGap
                                    sx={{ alignItems: 'center', flexWrap: 'wrap', mt: 1 }}
                                >
                                    <Chip
                                        size="small"
                                        label={categoria}
                                        sx={{
                                            backgroundColor: 'var(--color-superficie-suave)',
                                            color: 'var(--color-texto-secundario)',
                                        }}
                                    />
                                    <Chip
                                        size="small"
                                        label={prioridad}
                                        sx={{
                                            backgroundColor: 'var(--color-superficie-suave)',
                                            color: 'var(--color-texto-secundario)',
                                        }}
                                    />
                                    <Typography
                                        sx={{
                                            fontSize: '0.75rem',
                                            color: 'var(--color-texto-terciario)',
                                        }}
                                    >
                                        {asignado} · {fecha}
                                    </Typography>
                                </Stack>
                            </Box>

                            <IconoFlechaDerecha
                                sx={{
                                    mt: 0.25,
                                    fontSize: 18,
                                    color: 'var(--color-texto-terciario)',
                                }}
                            />
                        </Stack>
                    </ButtonBase>
                )
            })}
        </Stack>
    )
}