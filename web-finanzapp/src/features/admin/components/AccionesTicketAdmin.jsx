import { useState } from 'react'
import { Alert, Box, Divider, MenuItem, Stack, Typography } from '@mui/material'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { useAuth } from '../../../hooks/useAuth.js'
import { asignarTicket, catalogarTicket, cerrarTicket } from '../services/adminApi.js'
import { ROLES } from '../../../utils/constants.js'
import { COLORES_ROL, ETIQUETAS_ROL } from '../../trabajadores/constantes.js'

// opciones que acepta el backend
export const CATEGORIAS = {
    GENERAL: 'General',
    CUENTA: 'Cuenta',
    CARTERA: 'Cartera',
    PAGOS: 'Pagos',
    ERROR: 'Error',
    OTRO: 'Otro',
}

export const PRIORIDADES = {
    BAJA: 'Baja',
    MEDIA: 'Media',
    ALTA: 'Alta',
    URGENTE: 'Urgente',
}

export default function AccionesTicketAdmin({
    ticket,
    trabajadores = [],
    cargandoTrabajadores,
    alActualizar,
}) {
    const { usuario } = useAuth()
    const esAdmin = usuario?.rol === ROLES.ADMIN

    const [categoria, setCategoria] = useState(ticket.categoria)
    const [prioridad, setPrioridad] = useState(ticket.prioridad)
    const [trabajadorId, setTrabajadorId] = useState('')
    const [guardando, setGuardando] = useState(false)
    const [asignando, setAsignando] = useState(false)
    const [cerrando, setCerrando] = useState(false)
    const [confirmarCierre, setConfirmarCierre] = useState(false)
    const [error, setError] = useState('')
    const [exito, setExito] = useState('')

    const cerrado = ticket.estado === 'CERRADO'
    const asignadoAMi = ticket.asignacionActual?.trabajadorId === usuario?.idUsuario
    const asignadoAOtro = Boolean(ticket.asignacionActual && !asignadoAMi)
    const puedeCerrar = esAdmin || asignadoAMi

    async function guardarCatalogo() {
        setGuardando(true)
        setError('')
        setExito('')

        try {
            await catalogarTicket(ticket.idTicket, { categoria, prioridad })
            setExito('Ticket clasificado correctamente.')
            alActualizar()
        } catch (fallo) {
            setError(fallo.message)
        } finally {
            setGuardando(false)
        }
    }

    // admin elige trabajador; trabajador se toma el ticket
    async function asignar() {
        setAsignando(true)
        setError('')
        setExito('')

        try {
            const cuerpo = {
                idAsignacionActual: ticket.asignacionActual?.idAsignacion,
            }

            if (esAdmin) {
                cuerpo.trabajadorId = Number(trabajadorId)
            }

            await asignarTicket(ticket.idTicket, cuerpo)
            setExito(esAdmin ? 'Ticket asignado correctamente.' : 'Tomaste el ticket.')
            setTrabajadorId('')
            alActualizar()
        } catch (fallo) {
            setError(fallo.message)
        } finally {
            setAsignando(false)
        }
    }

    // cierre con confirmacion simple
    async function cerrar() {
        setCerrando(true)
        setError('')
        setExito('')

        try {
            await cerrarTicket(ticket.idTicket)
            setExito('Ticket cerrado correctamente.')
            setConfirmarCierre(false)
            alActualizar()
        } catch (fallo) {
            setError(fallo.message)
        } finally {
            setCerrando(false)
        }
    }

    if (cerrado) {
        return (
            <Alert severity="info">
                Este ticket está cerrado: no se puede modificar.
            </Alert>
        )
    }

    return (
        <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            {exito && <Alert severity="success">{exito}</Alert>}

            <Box>
                <Typography variant="h3">Clasificación</Typography>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 1.5,
                        mt: 1,
                    }}
                >
                    <Box sx={{ flex: 1 }}>
                        <CampoTexto
                            select
                            size="small"
                            label="Categoría"
                            value={categoria}
                            onChange={(evento) => setCategoria(evento.target.value)}
                        >
                            {Object.entries(CATEGORIAS).map(([valor, texto]) => (
                                <MenuItem key={valor} value={valor}>
                                    {texto}
                                </MenuItem>
                            ))}
                        </CampoTexto>
                    </Box>

                    <Box sx={{ flex: 1 }}>
                        <CampoTexto
                            select
                            size="small"
                            label="Prioridad"
                            value={prioridad}
                            onChange={(evento) => setPrioridad(evento.target.value)}
                        >
                            {Object.entries(PRIORIDADES).map(([valor, texto]) => (
                                <MenuItem key={valor} value={valor}>
                                    {texto}
                                </MenuItem>
                            ))}
                        </CampoTexto>
                    </Box>

                    <BotonAccion
                        size="small"
                        onClick={guardarCatalogo}
                        cargando={guardando}
                        textoCargando="Guardando..."
                        disabled={guardando}
                        sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
                    >
                        Guardar
                    </BotonAccion>
                </Box>
            </Box>

            <Divider sx={{ borderColor: 'var(--color-borde)' }} />

            <Box>
                <Typography variant="h3">Responsable</Typography>

                {esAdmin ? (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: 1.5,
                            mt: 1,
                        }}
                    >
                        <Box sx={{ flex: 1 }}>
                            <CampoTexto
                                select
                                size="small"
                                label="Trabajador"
                                value={trabajadorId}
                                onChange={(evento) => setTrabajadorId(evento.target.value)}
                                disabled={cargandoTrabajadores || asignando}
                            >
                                <MenuItem value="">Selecciona un trabajador</MenuItem>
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

                        <BotonAccion
                            size="small"
                            onClick={asignar}
                            cargando={asignando}
                            textoCargando="Asignando..."
                            disabled={!trabajadorId || asignando}
                            sx={{ alignSelf: { xs: 'stretch', sm: 'center' } }}
                        >
                            Asignar
                        </BotonAccion>
                    </Box>
                ) : (
                    <Box sx={{ mt: 1 }}>
                        <BotonAccion
                            size="small"
                            onClick={asignar}
                            cargando={asignando}
                            textoCargando="Tomando..."
                            disabled={asignando || asignadoAMi || asignadoAOtro}
                        >
                            {asignadoAMi ? 'Asignado a ti' : 'Tomar ticket'}
                        </BotonAccion>

                        {asignadoAOtro && (
                            <Typography
                                variant="caption"
                                sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    color: 'var(--color-texto-terciario)',
                                }}
                            >
                                Este ticket ya tiene otro responsable.
                            </Typography>
                        )}
                    </Box>
                )}
            </Box>

            <Divider sx={{ borderColor: 'var(--color-borde)' }} />

            <Box>
                <Typography variant="h3">Cerrar ticket</Typography>

                {confirmarCierre ? (
                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1}
                        sx={{ alignItems: { xs: 'stretch', sm: 'center' }, mt: 1 }}
                    >
                        <Typography variant="body2">
                            ¿Seguro que quieres cerrar este ticket?
                        </Typography>

                        <BotonAccion
                            size="small"
                            color="error"
                            onClick={cerrar}
                            cargando={cerrando}
                            textoCargando="Cerrando..."
                            disabled={cerrando}
                        >
                            Sí, cerrar
                        </BotonAccion>

                        <BotonAccion
                            size="small"
                            variant="text"
                            onClick={() => setConfirmarCierre(false)}
                            disabled={cerrando}
                        >
                            Cancelar
                        </BotonAccion>
                    </Stack>
                ) : (
                    <Box sx={{ mt: 1 }}>
                        <BotonAccion
                            size="small"
                            color="error"
                            onClick={() => setConfirmarCierre(true)}
                            disabled={!puedeCerrar}
                        >
                            Cerrar ticket
                        </BotonAccion>

                        {!puedeCerrar && (
                            <Typography
                                variant="caption"
                                sx={{
                                    display: 'block',
                                    mt: 0.5,
                                    color: 'var(--color-texto-terciario)',
                                }}
                            >
                                Solo el responsable actual o un administrador puede cerrar el ticket.
                            </Typography>
                        )}
                    </Box>
                )}
            </Box>
        </Stack>
    )
}
