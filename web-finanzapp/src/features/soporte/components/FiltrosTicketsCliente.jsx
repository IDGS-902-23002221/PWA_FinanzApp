import { Box, InputAdornment, Stack, Typography } from '@mui/material'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import { IconoBuscar } from '../../../components/ui/Iconos.jsx'

// Filtros que puede usar el cliente.
const FILTROS = [
  { valor: '', texto: 'Todos' },
  { valor: 'ABIERTO', texto: 'Pendiente' },
  { valor: 'EN_PROCESO', texto: 'En proceso' },
  { valor: 'CERRADO', texto: 'Cerrado' },
]

export default function FiltrosTicketsCliente({ filtro, texto, cargando, error,total, onFiltro, onTexto}){
    // la busqueda aparece cuando ya cargo y no hay error.
    const mostrarBusqueda = !cargando && !error
    const totalTexto = total === 1 ? '1 reporte' : `${total} reportes`

    return(
        <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
        }}
        >
            <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1 }}>
                {FILTROS.map((opcion) => {
                    const activo = filtro === opcion.valor
                    const variante = activo ? 'contained' : 'outlined'

                    return(
                        <BotonAccion
                        key={opcion.valor || 'todos'}
                        size="small"
                        variant={variante}
                        onClick={() => onFiltro(opcion.valor)}
                        sx={{
                            px: 2,
                            borderRadius: 'var(--radio-pill)',
                            fontSize: '0.8125rem',
                            fontWeight: 600,
                            textTransform: 'none',
                            whiteSpace: 'nowrap',
                        }}
                        >
                            {opcion.texto}
                        </BotonAccion>
                    )
                })}
            </Stack>

            {mostrarBusqueda &&(
                <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{
                    alignItems: { xs: 'stretch', sm: 'center' },
                    width: { xs: '100%', sm: 'auto' },
                }}
                >
                    <Box sx={{ width: { xs: '100%', sm: 260 } }}>
                        <CampoTexto
                        size="small"
                        placeholder="Buscar reporte..."
                        value={texto}
                        onChange={(evento) => onTexto(evento.target.value)}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                    <IconoBuscar sx={{ fontSize: 16 }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                        />
                    </Box>
                     <Typography
                        sx={{
                        fontSize: '0.8125rem',
                        color: 'var(--color-texto-secundario)',
                        }}
                    >
                        {totalTexto}
                    </Typography>
                </Stack>
            )}
        </Stack>
    )
}