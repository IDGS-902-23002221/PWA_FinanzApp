import { useState } from 'react'
import { Alert, Box, MenuItem, Stack, Typography } from '@mui/material'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import { crearTicket } from '../services/soporteApi.js'

// categorias del backend
const CATEGORIAS = [
  { valor: 'GENERAL', texto: 'General' },
  { valor: 'CUENTA', texto: 'Mi cuenta' },
  { valor: 'CARTERA', texto: 'Carteras' },
  { valor: 'PAGOS', texto: 'Pagos' },
  { valor: 'ERROR', texto: 'Error de la aplicación' },
  { valor: 'OTRO', texto: 'Otro' },
]

// formulario vacio
const VACIO = {
  asunto: '',
  descripcion: '',
  categoria: 'GENERAL',
}

export default function FormularioTicket({ alCrear }){
    const [formulario, setFormulario] = useState(VACIO)
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    function cambiar(campo) {
        return (evento) => {
        setError('')
        setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
        }
    }

     const completo = formulario.asunto.trim() !== '' && formulario.descripcion.trim() !== ''

     async function enviar(evento) {
        evento.preventDefault()
        if (!completo || enviando) return

        setEnviando(true)
        setError('')

        try{
            const ticket = await crearTicket({
                asunto: formulario.asunto.trim(),
                descripcion: formulario.descripcion.trim(),
                categoria: formulario.categoria,
            })
            setFormulario(VACIO)
            alCrear?.(ticket)
        }catch(fallo){
            setError(fallo.message || 'No se pudo crear el reporte')
        }finally{
            setEnviando(false)
        }
    }

    return(
        <Box component="form" noValidate onSubmit={enviar}>
            <Typography
            variant="body2"
            sx={{ color: 'var(--color-texto-secundario)', mb: 2 }}
            >
                Cuéntanos qué pasó y te responderemos en este mismo apartado.
            </Typography>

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
            </Stack>

            {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                </Alert>
            )}
            <BotonAccion
                type="submit"
                cargando={enviando}
                textoCargando="Enviando..."
                disabled={!completo}
                sx={{ mt: 2 }}
            >
                Enviar reporte
            </BotonAccion>
        </Box>
    )
}


