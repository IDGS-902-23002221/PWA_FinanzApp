import { useState } from 'react'
import { Alert, Stack, Typography } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'
import MensajeContraseniaTemporal from './MensajeContraseniaTemporal.jsx'
import { activarTrabajador } from '../services/trabajadoresApi.js'

export default function DialogoReactivarTrabajador({ trabajador, alCerrar, alReactivado}){
    const [temporal, setTemporal] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    function cerrar() {
        if (!enviando) alCerrar()
    }

    async function reactivar() {
        setError('')
        setEnviando(true)

        try {
            const datos = await activarTrabajador(trabajador.idUsuario)
            setTemporal(datos.contraseniaTemporal)
            alReactivado()
        } catch (fallo) {
            setError(fallo.message || 'No se pudo reactivar al trabajador.')
        } finally {
            setEnviando(false)
        }
    }

    const acciones = temporal ? (
        <BotonAccion variant="text" onClick={alCerrar} sx={sxBotonCompacto}>
            Listo
        </BotonAccion>
    ) : (
        <>
            <BotonAccion
                variant="text"
                onClick={cerrar}
                disabled={enviando}
                sx={sxBotonCompacto}
            >
                Cancelar
            </BotonAccion>

            <BotonAccion
                color="success"
                onClick={reactivar}
                cargando={enviando}
                textoCargando="Reactivando..."
                sx={sxBotonCompacto}
            >
                Reactivar
            </BotonAccion>
        </>
    )

    return (
        <DialogoBase
            abierto
            onCerrar={cerrar}
            titulo="Reactivar trabajador"
            maxWidth="xs"
            acciones={acciones}
        >
            {temporal ? (
                <MensajeContraseniaTemporal
                    contrasenia={temporal}
                    mensaje="Trabajador reactivado. Comparte estos datos con la persona."
                />
            ) : (
                <Stack spacing={2}>
                    <Typography variant="body2">
                        ¿Reactivar a {trabajador?.nombre}? Se generará una
                        contraseña temporal nueva y deberá cambiarla al iniciar
                        sesión.
                    </Typography>

                    {error && <Alert severity="error">{error}</Alert>}
                </Stack>
            )}
        </DialogoBase>
    )
}