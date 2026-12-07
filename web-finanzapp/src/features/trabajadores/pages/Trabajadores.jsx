import { useState } from 'react'
import { Alert, Box, Chip, Pagination, Stack, Tab, Tabs, Typography } from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { IconoMas, IconoPersonas } from '../../../components/ui/Iconos.jsx'
import { sxBotonCompacto, sxBotonPrimario } from '../../../styles/estilosBotones.js'
import DialogoTrabajador from '../components/DialogoTrabajador.jsx'
import DialogoEliminarTrabajador from '../components/DialogoEliminarTrabajador.jsx'
import DialogoReactivarTrabajador from '../components/DialogoReactivarTrabajador.jsx'
import useTrabajadoresAdmin from '../hooks/useTrabajadoresAdmin.js'
import { ESTADOS_TRABAJADOR, ETIQUETAS_ROL } from '../constantes.js'


function estiloBoton(color) {
    return {
        ...sxBotonCompacto,
        color,
        backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
        '&:hover': {
            backgroundColor: `color-mix(in srgb, ${color} 18%, transparent)`,
        },
    }
}

export default function Trabajadores(){
    const {
        trabajadores,
        paginacion,
        pagina,
        cargando,
        error,
        setPagina,
        recargar,
        estado,
        cambiarEstado
    } = useTrabajadoresAdmin()

    const [editor, setEditor] = useState(null)
    const [porEliminar, setPorEliminar] = useState(null)
    const [porReactivar, setPorReactivar] = useState(null)

    function alGuardar() {
        recargar()
        if (editor?.trabajador) setEditor(null)
    }

    const tituloVacio =
        estado === 'ACTIVO' ? 'Sin trabajadores registrados' : 'Sin trabajadores inactivos'

    const mensajeVacio =
        estado === 'ACTIVO' ? 'Cuando se dé de alta personal de soporte aparecerá aquí.' : 'Aquí aparecerán los trabajadores dados de baja.'

    return (
        <Stack spacing={3}>
            <EncabezadoPagina
            titulo="Trabajadores"
            descripcion="Personal de soporte y los tickets que tiene asignados."
            >
                <BotonAccion
                size="small"
                startIcon={<IconoMas sx={{ fontSize: 16 }} />}
                onClick={() => setEditor({ trabajador: null })}
                sx={sxBotonPrimario}
                >
                    Nuevo trabajador
                </BotonAccion>

                <BotonAccion
                size="small"
                variant="outlined"
                onClick={recargar}
                disabled={cargando}
                sx={sxBotonCompacto}
                >
                    Actualizar
                </BotonAccion>
            </EncabezadoPagina>

            <Tabs
                value={estado}
                onChange={(_evento, valor) => cambiarEstado(valor)}
                sx={{ borderBottom: '1px solid var(--color-borde)' }}
            >
                <Tab value="ACTIVO" label="Activos" />
                <Tab value="INACTIVO" label="Inactivos" />
            </Tabs>

            {error && <Alert severity="error">{error}</Alert>}

            {cargando && <Cargando variante="lista" filas={4} />}

            {!cargando && trabajadores.length === 0 && (
                <EstadoVacio
                Icono={IconoPersonas}
                titulo={tituloVacio}
                descripcion={mensajeVacio}
                />
            )}

            {!cargando && trabajadores.length > 0 && (
                <Stack spacing={1.5}>
                    {trabajadores.map((trabajador) => {
                        const tickets = trabajador.tickets ?? []
                        const estadoTexto = ESTADOS_TRABAJADOR[trabajador.estatus] ?? trabajador.estatus
                        const rol = ETIQUETAS_ROL[trabajador.rolGlobal] ?? trabajador.rolGlobal
                        const activo = trabajador.estatus === 'ACTIVO'
                        const tieneTickets = tickets.length > 0

                        let textoTickets = 'Sin tickets asignados'
                        if (tickets.length === 1) textoTickets = '1 ticket asignado'
                        else if (tickets.length > 1) textoTickets = `${tickets.length} tickets asignados`

                        return (
                            <Tarjeta
                                key={trabajador.idUsuario}
                                sx={{ p: 2, borderRadius: 'var(--radio-md)', boxShadow: 'none' }}
                            >
                                <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    spacing={1}
                                    sx={{
                                        alignItems: { xs: 'flex-start', sm: 'center' },
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography sx={{ fontWeight: 700 }}>{trabajador.nombre}</Typography>
                                        <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}>
                                            {trabajador.correo}
                                        </Typography>
                                    </Box>

                                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                                        <Chip
                                        size="small"
                                        label={estadoTexto}
                                        sx={{
                                            backgroundColor: activo ? 'var(--color-resuelto-fondo)' : 'var(--color-superficie-suave)',
                                            color: activo ? 'var(--color-resuelto)' : 'var(--color-texto-secundario)',
                                            fontWeight: 700,
                                        }}
                                        />
                                        <Chip
                                        size="small"
                                        label={rol}
                                        sx={{
                                            backgroundColor: 'var(--color-superficie-suave)',
                                            color: 'var(--color-texto-secundario)',
                                            fontWeight: 600,
                                        }}
                                        />
                                        {activo && (
                                            <>
                                                <BotonAccion
                                                size="small"
                                                variant="text"
                                                onClick={() => setEditor({ trabajador })}
                                                sx={estiloBoton('var(--color-info)')}
                                                >
                                                    Editar
                                                </BotonAccion>
                                                <BotonAccion
                                                size="small"
                                                variant="text"
                                                color="error"
                                                onClick={() => setPorEliminar(trabajador)}
                                                sx={{
                                                    ...estiloBoton('var(--color-error)'),
                                                    '&.Mui-disabled': {
                                                        color: 'var(--color-texto-terciario)',
                                                        backgroundColor: 'var(--color-superficie-suave)',
                                                    },
                                                }}
                                                >
                                                    Dar de baja
                                                </BotonAccion>
                                            </>
                                        )}
                                        {!activo && trabajador.rolGlobal === 'TRABAJADOR' && (
                                            <BotonAccion
                                                size="small"
                                                variant="text"
                                                onClick={() => setPorReactivar(trabajador)}
                                                sx={estiloBoton('var(--color-resuelto)')}
                                            >
                                                Reactivar
                                            </BotonAccion>
                                        )}
                                    </Stack>
                                </Stack>

                                <Box sx={{ mt: 1.5 }}>
                                    <Chip
                                    size="small"
                                    label={textoTickets}
                                    sx={{
                                        backgroundColor: tieneTickets ? 'var(--color-resuelto-fondo)' : 'var(--color-superficie-suave)',
                                        color: tieneTickets ? 'var(--color-resuelto)' : 'var(--color-texto-secundario)',
                                        fontWeight: 600,
                                    }}
                                    />
                                </Box>
                            </Tarjeta>
                        )
                    })}
                </Stack>
            )}

            {!cargando && paginacion && paginacion.totalPaginas > 1 && (
                <Pagination
                count={paginacion.totalPaginas}
                page={pagina}
                onChange={(_evento, valor) => setPagina(valor)}
                color="primary"
                sx={{ alignSelf: 'center' }}
                />
            )}

            {editor && (
                <DialogoTrabajador
                key={editor.trabajador?.idUsuario ?? 'nuevo'}
                trabajador={editor.trabajador}
                onCerrar={() => setEditor(null)}
                onGuardado={alGuardar}
                />
            )}

            {porEliminar && (
                <DialogoEliminarTrabajador
                trabajador={porEliminar}
                onCerrar={() => setPorEliminar(null)}
                onEliminado={() => {
                    setPorEliminar(null)
                    recargar()
                }}
                />
            )}

            {porReactivar && (
                <DialogoReactivarTrabajador
                    trabajador={porReactivar}
                    alCerrar={() => setPorReactivar(null)}
                    alReactivado={recargar}
                />
            )}
        </Stack>
    )
}
