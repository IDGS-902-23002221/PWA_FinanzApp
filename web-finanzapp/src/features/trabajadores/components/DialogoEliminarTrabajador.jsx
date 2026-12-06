import { useState } from 'react'
import { Alert, Stack, Typography } from '@mui/material'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import { eliminarTrabajador } from '../services/trabajadoresApi.js'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'

// confirma la baja logica del trabajador
export default function DialogoEliminarTrabajador({ trabajador, onCerrar, onEliminado }) {
    const [errorEnvio, setErrorEnvio] = useState('')
    const [enviando, setEnviando] = useState(false)

    const abiertos = (trabajador.tickets ?? []).filter((ticket) => ticket.estado !== 'CERRADO' )

    const textoTickets = abiertos.length === 1 ? '1 ticket abierto': `${abiertos.length} tickets abiertos`


    async function eliminar() {
        setEnviando(true)
        setErrorEnvio('')

        try {
            await eliminarTrabajador(trabajador.idUsuario)
            onEliminado()
        } catch (fallo) {
            setErrorEnvio(fallo.message || 'No se pudo dar de baja al trabajador.')
        } finally {
            setEnviando(false)
        }
    }

    const acciones = (
        <>
            <BotonAccion
            type="button"
            variant="text"
            onClick={onCerrar}
            disabled={enviando}
            sx={sxBotonCompacto}
            >
                Cancelar
            </BotonAccion>

            <BotonAccion
            type="button"
            color="error"
            onClick={eliminar}
            cargando={enviando}
            textoCargando="Dando de baja..."
            sx={sxBotonCompacto}
            >
                Dar de baja
            </BotonAccion>
        </>
    )

    return(
        <DialogoBase
        onCerrar={onCerrar}
        titulo={`¿Dar de baja a ${trabajador.nombre}?`}
        acciones={acciones}
        >
            <Stack spacing={2}>
                <Typography variant="body2">
                    El trabajador quedará inactivo y ya no podrá iniciar sesión.
                    Su registro y los tickets que cerró se conservan.
                </Typography>

                {abiertos.length > 0 && (
                    <Alert severity="warning">
                        Tiene {textoTickets}. Al darlo de baja quedan sin asignar.
                    </Alert>
                )}

                {errorEnvio && <Alert severity="error">{errorEnvio}</Alert>}
            </Stack>
        </DialogoBase>

    )
}