import { Box, MenuItem, Stack, Typography } from '@mui/material'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import { COLORES_ROL, ETIQUETAS_ROL } from '../../trabajadores/constantes.js'

// Estados que acepta el backend.
const ESTADOS = {
    ABIERTO: 'Abierto',
    EN_PROCESO: 'En proceso',
    ESPERA: 'En espera',
    RESUELTO: 'Resuelto',
    CERRADO: 'Cerrado',
}

const CATEGORIAS = {
    GENERAL: 'General',
    CUENTA: 'Cuenta',
    CARTERA: 'Cartera',
    PAGOS: 'Pagos',
    ERROR: 'Error',
    OTRO: 'Otro',
}

const PRIORIDADES = {
    BAJA: 'Baja',
    MEDIA: 'Media',
    ALTA: 'Alta',
    URGENTE: 'Urgente',
}

export default function FiltrosTicketsAdmin({ filtros,trabajadores, cargandoTrabajadores, hayFiltros, total,  onChange, onLimpiar,}){
    // Texto del contador sin meter ternarios en el JSX.
    const totalTexto = total === 1 ? '1 ticket' : `${total} tickets`

    return(
         <Stack
            direction={{ xs: 'column', md: 'row' }}
            useFlexGap
            spacing={1.5}
            sx={{ alignItems: { xs: 'stretch', md: 'center' }, flexWrap: 'wrap' }}
        >
            <Box sx={{ minWidth: { xs: '100%', md: 160 }, flex: 1 }}>
                <CampoTexto
                    select
                    size="small"
                    label="Estado"
                    value={filtros.estado}
                    onChange={(evento) => onChange('estado', evento.target.value)}
                    SelectProps={{ displayEmpty: true }}
                >
                    <MenuItem value="">Todos</MenuItem>
                    {Object.entries(ESTADOS).map(([valor, texto]) => (
                        <MenuItem key={valor} value={valor}>{texto}</MenuItem>
                    ))}
                </CampoTexto>
            </Box>

            <Box sx={{ minWidth: { xs: '100%', md: 160 }, flex: 1 }}>
                <CampoTexto
                    select
                    size="small"
                    label="Prioridad"
                    value={filtros.prioridad}
                    onChange={(evento) => onChange('prioridad', evento.target.value)}
                    SelectProps={{ displayEmpty: true }}
                >
                    <MenuItem value="">Todas</MenuItem>
                    {Object.entries(PRIORIDADES).map(([valor, texto]) => (
                        <MenuItem key={valor} value={valor}>{texto}</MenuItem>
                    ))}
                </CampoTexto>
            </Box>

            <Box sx={{ minWidth: { xs: '100%', md: 160 }, flex: 1 }}>
                <CampoTexto
                    select
                    size="small"
                    label="Categoría"
                    value={filtros.categoria}
                    onChange={(evento) => onChange('categoria', evento.target.value)}
                    SelectProps={{ displayEmpty: true }}
                >
                    <MenuItem value="">Todas</MenuItem>
                    {Object.entries(CATEGORIAS).map(([valor, texto]) => (
                        <MenuItem key={valor} value={valor}>{texto}</MenuItem>
                    ))}
                </CampoTexto>
            </Box>

            <Box sx={{ minWidth: { xs: '100%', md: 200 }, flex: 1 }}>
                <CampoTexto
                    select
                    size="small"
                    label="Responsable"
                    value={filtros.responsable}
                    onChange={(evento) => onChange('responsable', evento.target.value)}
                    SelectProps={{ displayEmpty: true }}
                    disabled={cargandoTrabajadores}
                >
                    <MenuItem value="">Todos</MenuItem>
                    <MenuItem value="0">Sin asignar</MenuItem>
                    {trabajadores.map((trabajador) => {
                        const rol = ETIQUETAS_ROL[trabajador.rolGlobal] ?? trabajador.rolGlobal
                        const colorRol = COLORES_ROL[trabajador.rolGlobal] ?? 'var(--color-texto-secundario)'

                        return (
                            <MenuItem
                                key={trabajador.idUsuario}
                                value={String(trabajador.idUsuario)}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <span>{trabajador.nombre}</span>
                                    <Box
                                        component="span"
                                        sx={{
                                            color: colorRol,
                                            fontWeight: 700,
                                            fontSize: '0.75rem',
                                        }}
                                    >
                                        · {rol}
                                    </Box>
                                </Box>
                            </MenuItem>
                        )
                    })}
                </CampoTexto>
            </Box>

            <Box sx={{ minWidth: { xs: '100%', md: 160 }, flex: 1 }}>
                <CampoTexto
                    type="date"
                    size="small"
                    label="Desde"
                    value={filtros.desde}
                    onChange={(evento) => onChange('desde', evento.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                />
            </Box>

            <Box sx={{ minWidth: { xs: '100%', md: 160 }, flex: 1 }}>
                <CampoTexto
                    type="date"
                    size="small"
                    label="Hasta"
                    value={filtros.hasta}
                    onChange={(evento) => onChange('hasta', evento.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                />
            </Box>

            <BotonAccion
                variant="text"
                onClick={onLimpiar}
                disabled={!hayFiltros}
                sx={{ textTransform: 'none' }}
            >
                Limpiar filtros
            </BotonAccion>

            <Typography
                sx={{
                    fontSize: '0.8125rem',
                    color: 'var(--color-texto-terciario)',
                    whiteSpace: 'nowrap',
                }}
            >
                {totalTexto}
            </Typography>
        </Stack>
    )
} 