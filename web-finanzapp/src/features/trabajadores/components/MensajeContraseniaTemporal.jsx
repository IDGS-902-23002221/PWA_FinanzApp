import { Alert, Box, Stack, Typography } from '@mui/material'

export default function MensajeContraseniaTemporal({ contrasenia, mensaje = 'Comparte estos datos con la persona.'}) {
    return (
        <Stack spacing={1.5}>
            <Alert severity="success">{mensaje}</Alert>

            <Typography variant="body2">
                Contraseña temporal:{' '}
                <Box component="span" sx={{ fontWeight: 700 }}>
                    {contrasenia}
                </Box>
            </Typography>

            <Typography
                variant="body2"
                sx={{ color: 'var(--color-texto-terciario)' }}
            >
                Se le pedirá cambiarla al iniciar sesión. Cópiala ahora: no se vuelve a mostrar.
            </Typography>
        </Stack>
    )
}