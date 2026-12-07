import { Stack, Typography } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'

// confirma la baja de un reporte
export default function DialogoEliminarTicket({ abierto, ticket, eliminando, alCerrar, alConfirmar}) {
    const acciones = (
        <>
            <BotonAccion
                variant="text"
                onClick={alCerrar}
                disabled={eliminando}
                sx={sxBotonCompacto}
            >
                Cancelar
            </BotonAccion>

            <BotonAccion
                color="error"
                onClick={alConfirmar}
                cargando={eliminando}
                textoCargando="Eliminando..."
                sx={sxBotonCompacto}
            >
                Eliminar
            </BotonAccion>
        </>
    )

    return (
        <DialogoBase
            abierto={abierto}
            onCerrar={alCerrar}
            titulo="Eliminar reporte"
            acciones={acciones}
        >
            <Stack spacing={2}>
                <Typography variant="body2">
                    ¿Seguro que quieres eliminar el reporte #{ticket?.idTicket}?
                    Esta acción no se puede deshacer.
                </Typography>
            </Stack>
        </DialogoBase>
    )
}