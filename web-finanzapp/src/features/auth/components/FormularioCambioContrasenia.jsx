import { Alert, Box, Stack } from '@mui/material'
import CampoContrasenia from './CampoContrasenia.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'
import useCambioContrasenia from '../hooks/useCambioContrasenia.js'

export default function FormularioCambioContrasenia({ alCambiar }) {
    const {
        formulario,
        errores,
        error,
        cargando,
        actualizar,
        guardar,
    } = useCambioContrasenia({ alCambiar })

    return (
        <Box component="form" noValidate onSubmit={guardar} sx={{ mt: 3 }}>
            <Stack spacing={2}>
                <CampoContrasenia
                    size="small"
                    required
                    label="Contraseña actual"
                    autoComplete="current-password"
                    value={formulario.actual}
                    onChange={actualizar('actual')}
                    error={Boolean(errores.actual)}
                    helperText={errores.actual}
                />

                <CampoContrasenia
                    size="small"
                    required
                    label="Nueva contraseña"
                    autoComplete="new-password"
                    value={formulario.nueva}
                    onChange={actualizar('nueva')}
                    error={Boolean(errores.nueva)}
                    helperText={ errores.nueva || 'Mínimo 8 caracteres, una mayúscula y un número.' }
                />

                <CampoContrasenia
                    size="small"
                    required
                    label="Confirmar contraseña"
                    autoComplete="new-password"
                    value={formulario.confirmar}
                    onChange={actualizar('confirmar')}
                    error={Boolean(errores.confirmar)}
                    helperText={errores.confirmar}
                />

                {error && <Alert severity="error">{error}</Alert>}

                <BotonAccion
                    type="submit"
                    fullWidth
                    cargando={cargando}
                    textoCargando="Guardando..."
                    sx={{ ...sxBotonCompacto, mt: 1 }}
                >
                    Cambiar contraseña
                </BotonAccion>
            </Stack>
        </Box>
    )
}