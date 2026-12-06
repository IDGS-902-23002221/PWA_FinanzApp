import { Box, Stack, Typography } from '@mui/material'
import IconoAvatar from '../../../components/atoms/IconoAvatar.jsx'
import { formatearFecha } from '../../../utils/formato.js'

// muestra una sola respuesta del hilo
export default function RespuestaTicket({ respuesta }) {
    const autor = respuesta.autor ?? 'Soporte'
    const fecha = respuesta.fechaCreacion ? formatearFecha(respuesta.fechaCreacion) : ''

    return (
        <Box
            sx={{
                p: 2,
                border: '1px solid var(--color-borde)',
                borderRadius: 'var(--radio-md)',
                backgroundColor: 'var(--color-superficie-suave)',
            }}
        >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', mb: 1 }}>
                <IconoAvatar iniciales={respuesta.iniciales} nombre={autor} tamano={28} />
                <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>
                        {autor}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--color-texto-terciario)' }} >
                        {fecha}
                    </Typography>
                </Box>
            </Stack>

            <Typography variant="body1">{respuesta.mensaje}</Typography>
        </Box>
    )
}