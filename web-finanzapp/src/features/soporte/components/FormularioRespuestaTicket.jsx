import { useState } from 'react'
import { Box } from '@mui/material'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'

// maneja el texto, el envio y el error
export default function FormularioRespuestaTicket({ alEnviar, alEnviado, etiqueta = 'Responder al soporte', textoBoton = 'Responder'}) {
    const [mensaje, setMensaje] = useState('')
    const [enviando, setEnviando] = useState(false)
    const [error, setError] = useState('')

    function cambiarMensaje(evento) {
        setMensaje(evento.target.value)
        setError('')
    }

    async function enviar(evento) {
        evento.preventDefault()
        const texto = mensaje.trim()

        if (!texto) {
            setError('Escribe tu respuesta.')
            return
        }

        setEnviando(true)
        setError('')

        try {
            // el padre decide que API usar
            await alEnviar(texto)
            setMensaje('')
            alEnviado?.()
        } catch (fallo) {
            setError(fallo.message || 'No se pudo enviar la respuesta.')
        } finally {
            setEnviando(false)
        }
    }

    return (
        <Box component="form" noValidate onSubmit={enviar} sx={{ mt: 2 }}>
            <CampoTexto
                label={etiqueta}
                size="small"
                multiline
                minRows={2}
                value={mensaje}
                onChange={cambiarMensaje}
                disabled={enviando}
                error={Boolean(error)}
                helperText={error}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <BotonAccion type="submit" size="small" cargando={enviando} textoCargando="Enviando..." disabled={!mensaje.trim()}>
                    {textoBoton}
                </BotonAccion>
            </Box>
        </Box>
    )
}