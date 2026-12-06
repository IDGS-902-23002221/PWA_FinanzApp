import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import EstadoTicket from '../../soporte/components/EstadoTicket.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { formatearFecha } from '../../../utils/formato.js'

// etiquetas legibles para categoria y prioridad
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

// cabecera comun para no repetir estilos
const sxCabecera = {
    fontWeight: 700,
    whiteSpace: 'nowrap',
    backgroundColor: 'var(--color-superficie-suave)',
}

export default function TablaTicketsAdmin({tickets, seleccionadoId, onAbrir}){
    return(
        <Tarjeta sx={{ overflow: 'hidden' }}>
            <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 860 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={sxCabecera}>Folio</TableCell>
                            <TableCell sx={sxCabecera}>Asunto</TableCell>
                            <TableCell sx={sxCabecera}>Cliente</TableCell>
                            <TableCell sx={sxCabecera}>Estado</TableCell>
                            <TableCell sx={sxCabecera}>Categoria</TableCell>
                            <TableCell sx={sxCabecera}>Prioridad</TableCell>
                            <TableCell sx={sxCabecera}>Asignado</TableCell>
                            <TableCell sx={sxCabecera}>Fecha</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tickets.map((ticket) => {
                            // Calculamos los textos antes del JSX.
                            const categoria = CATEGORIAS[ticket.categoria] ?? ticket.categoria
                            const prioridad = PRIORIDADES[ticket.prioridad] ?? ticket.prioridad
                            const asignado = ticket.asignado || 'Sin asignar'
                            const fecha = formatearFecha(ticket.fechaCreacion)

                            return (
                                <TableRow
                                    key={ticket.idTicket}
                                    hover
                                    selected={ticket.idTicket === seleccionadoId}
                                    onClick={() => onAbrir(ticket.idTicket)}
                                    sx={{ cursor: 'pointer' }}
                                >
                                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                                        #{ticket.idTicket}
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            maxWidth: 260,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {ticket.asunto}
                                    </TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        {ticket.cliente || '—'}
                                    </TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        <EstadoTicket estado={ticket.estado} />
                                    </TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        {categoria}
                                    </TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        {prioridad}
                                    </TableCell>
                                    <TableCell
                                        sx={{
                                            whiteSpace: 'nowrap',
                                            color: ticket.asignado
                                                ? 'inherit'
                                                : 'var(--color-texto-terciario)',
                                        }}
                                    >
                                        {asignado}
                                    </TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                        {fecha}
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Tarjeta>
    )
}