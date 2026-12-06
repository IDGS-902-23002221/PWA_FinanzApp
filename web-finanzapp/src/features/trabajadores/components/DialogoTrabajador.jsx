import { Alert, Box, Stack, Typography } from '@mui/material'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import useFormularioTrabajador from '../hooks/useFormularioTrabajador.js'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'

// dialogo para crear o editar un trabajador
export default function DialogoTrabajador({ trabajador, onCerrar, onGuardado }) {
    const {
        esEdicion,
        formulario,
        errores,
        errorEnvio,
        enviando,
        temporal,
        actualizar,
        guardar,
    } = useFormularioTrabajador({ trabajador, onGuardado })

    const titulo = esEdicion ? 'Editar trabajador' : 'Nuevo trabajador'
    const textoGuardar = esEdicion ? 'Guardar cambios' : 'Crear trabajador'
    const textoCancelar = temporal ? 'Listo' : 'Cancelar'

    const acciones = (
        <>
            <BotonAccion
            type="button"
            variant="text"
            onClick={onCerrar}
            disabled={enviando}
            sx={sxBotonCompacto}
            >
                {textoCancelar}
            </BotonAccion>

            {!temporal && (
                <BotonAccion
                type="submit"
                cargando={enviando}
                textoCargando="Guardando..."
                sx={sxBotonCompacto}
                >
                    {textoGuardar}
                </BotonAccion>
            )}
        </>
    )

    return (
        <DialogoBase
        onCerrar={onCerrar}
        titulo={titulo}
        maxWidth="xs"
        onSubmit={guardar}
        acciones={acciones}
        >
            {temporal ? (
                <Stack spacing={1.5}>
                    <Alert severity="success">
                        Trabajador creado. Comparte estos datos con la persona.
                    </Alert>

                    <Typography variant="body2">
                        Contraseña temporal:{' '}
                        <Box component="span" sx={{ fontWeight: 700 }}>
                            {temporal}
                        </Box>
                    </Typography>

                    <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}>
                        Se le pedirá cambiarla al iniciar sesión. Cópiala ahora: no se vuelve a mostrar.
                    </Typography>
                </Stack>
            ) : (
                <Stack spacing={2} sx={{ pt: 1 }}>
                    <CampoTexto
                    size="small"
                    required
                    label="Nombre"
                    value={formulario.nombreUsuario}
                    onChange={actualizar('nombreUsuario')}
                    error={Boolean(errores.nombreUsuario)}
                    helperText={errores.nombreUsuario}
                    autoFocus
                    />

                    <CampoTexto
                    size="small"
                    required
                    label="Primer apellido"
                    value={formulario.apaterno}
                    onChange={actualizar('apaterno')}
                    error={Boolean(errores.apaterno)}
                    helperText={errores.apaterno}
                    />

                    <CampoTexto
                    size="small"
                    label="Segundo apellido (opcional)"
                    value={formulario.amaterno}
                    onChange={actualizar('amaterno')}
                    />

                    <CampoTexto
                    size="small"
                    required
                    label="Correo"
                    type="email"
                    value={formulario.correo}
                    onChange={actualizar('correo')}
                    error={Boolean(errores.correo)}
                    helperText={errores.correo}
                    />
                    {errorEnvio && <Alert severity="error">{errorEnvio}</Alert>}
                </Stack>
            )}
        </DialogoBase>
    )
}