import { useState } from 'react'
import { Alert, MenuItem, Stack } from '@mui/material'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { actualizarTicket } from '../services/soporteApi.js'

// categorias que acepta el backend
const CATEGORIAS = [
  { valor: 'GENERAL', texto: 'General' },
  { valor: 'CUENTA', texto: 'Mi cuenta' },
  { valor: 'CARTERA', texto: 'Carteras' },
  { valor: 'PAGOS', texto: 'Pagos' },
  { valor: 'ERROR', texto: 'Error de la aplicación' },
  { valor: 'OTRO', texto: 'Otro' },
]

export default function DialogoEditarTicket({ ticket, abierto, alCerrar, alGuardar}){

    const [formulario, setFormulario] = useState({
        asunto: ticket?.asunto ?? '',
        descripcion: ticket?.descripcion ?? '',
        categoria: ticket?.categoria ?? 'GENERAL',
    })
    const [error, setError] = useState('')
    const [guardando, setGuardando] = useState(false)

    // si no hay ticket, no hay formulario que mostrar
    if (!ticket) return null

    function cambiar(campo) {
        return (evento) => {
            setError('')
            setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
        }
    }

    const completo = formulario.asunto.trim() !== '' && formulario.descripcion.trim() !== ''

    async function guardar() {
        if (!completo || guardando) return

        setGuardando(true)
        setError('')

        try {
        const actualizado = await actualizarTicket(ticket.idTicket, {
            asunto: formulario.asunto.trim(),
            descripcion: formulario.descripcion.trim(),
            categoria: formulario.categoria,
        })

        alGuardar?.(actualizado)
        } catch (fallo) {
        setError(fallo.message || 'No se pudo actualizar el reporte.')
        } finally {
        setGuardando(false)
        }
    }

     const acciones = (
        <>
            <BotonAccion
                variant="text"
                onClick={alCerrar}
                disabled={guardando}
                sx={sxBotonCompacto}
            >
                Cancelar
            </BotonAccion>

            <BotonAccion
                onClick={guardar}
                disabled={!completo}
                cargando={guardando}
                textoCargando="Guardando..."
                sx={sxBotonCompacto}
            >
                Guardar cambios
            </BotonAccion>
        </>
    )


    return (
        <DialogoBase
            abierto={abierto}
            onCerrar={alCerrar}
            titulo={`Editar reporte #${ticket.idTicket}`}
            maxWidth="sm"
            dividers
            acciones={acciones}
        >
            <Stack spacing={2}>
                <CampoTexto
                    label="Asunto"
                    size="small"
                    required
                    value={formulario.asunto}
                    onChange={cambiar('asunto')}
                    slotProps={{ htmlInput: { maxLength: 150 } }}
                    helperText={`${formulario.asunto.length}/150`}
                />

                <CampoTexto
                    label="Descripción"
                    size="small"
                    required
                    multiline
                    minRows={4}
                    value={formulario.descripcion}
                    onChange={cambiar('descripcion')}
                    slotProps={{ htmlInput: { maxLength: 3000 } }}
                    helperText={`${formulario.descripcion.length}/3000`}
                />

                <CampoTexto
                    select
                    label="Categoría"
                    size="small"
                    value={formulario.categoria}
                    onChange={cambiar('categoria')}
                >
                    {CATEGORIAS.map((categoria) => (
                        <MenuItem key={categoria.valor} value={categoria.valor}>
                            {categoria.texto}
                        </MenuItem>
                    ))}
                </CampoTexto>

                {error && <Alert severity="error">{error}</Alert>}
            </Stack>
        </DialogoBase>
    )
}