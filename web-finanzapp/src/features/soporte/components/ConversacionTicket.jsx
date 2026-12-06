import { Box, Stack, Typography } from '@mui/material'
import RespuestaTicket from './RespuestaTicket.jsx'

// lista de respuestas con estado vacio
export default function ConversacionTicket({ respuestas = [] }) {
    if (respuestas.length === 0) {
        return (
            <Box
                sx={{
                    p: 2,
                    border: '1px dashed var(--color-borde)',
                    borderRadius: 'var(--radio-md)',
                }}
            >
                <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}>
                    Todavía no hay respuestas para este ticket.
                </Typography>
            </Box>
        )
    }

    return (
        <Stack spacing={1.5}>
            {respuestas.map((respuesta) => (
                <RespuestaTicket key={respuesta.idRespuesta} respuesta={respuesta} />
            ))}
        </Stack>
    )
}