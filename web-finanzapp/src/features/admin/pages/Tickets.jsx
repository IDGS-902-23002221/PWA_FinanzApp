import { Alert, Box, Pagination, Stack, Typography } from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { IconoPersonas } from '../../../components/ui/Iconos.jsx'
import FiltrosTicketsAdmin from '../components/FiltrosTicketsAdmin.jsx'
import TablaTicketsAdmin from '../components/TablaTicketsAdmin.jsx'
import TarjetasTicketsAdmin from '../components/TarjetasTicketsAdmin.jsx'
import DetalleTicketAdmin from '../components/DetalleTicketAdmin.jsx'
import useTicketsAdmin from '../hooks/useTicketsAdmin.js'

// mismo tamano de pagina que usa el hook
const POR_PAGINA = 20

export default function Tickets(){
    const {
        tickets, filtros, cargando, error, pagina, total, totalPaginas, seleccionado, seleccionadoId, setSeleccionadoId, trabajadores, cargandoTrabajadores, hayFiltros,setPagina, recargar, cambiarFiltro, limpiarFiltros,
    } = useTicketsAdmin()

    const desde = total === 0 ? 0 : (pagina - 1) * POR_PAGINA + 1
    const hasta = Math.min(pagina * POR_PAGINA, total)
    const mostrarPaginacion = totalPaginas > 1

    const tituloVacio = hayFiltros ? 'No hay tickets con esos filtros' : 'Todavía no hay tickets'
    const mensajeVacio = hayFiltros ? 'Prueba con otros filtros o limpia la búsqueda.' : 'Cuando llegue un ticket, va a aparecer aquí.'

    const accionVacio = hayFiltros ? (
        <BotonAccion variant="outlined" onClick={limpiarFiltros}>
            Limpiar filtros
        </BotonAccion>
    ) : null

    return(
         <Stack spacing={3}>
            <EncabezadoPagina titulo="Tickets" descripcion="Gestiona los tickets de soporte y asigna responsables." />

            <Stack spacing={1.5}>
                <Typography variant="h2">Bandeja de tickets</Typography>

                <FiltrosTicketsAdmin
                    filtros={filtros}
                    trabajadores={trabajadores}
                    cargandoTrabajadores={cargandoTrabajadores}
                    hayFiltros={hayFiltros}
                    total={total}
                    onChange={cambiarFiltro}
                    onLimpiar={limpiarFiltros}
                />
            </Stack>

            {cargando && (
                <Cargando variante="tabla" filas={6} columnas={8} />
            )}

            {!cargando && error && (
                <Tarjeta sx={{ p: 3 }}>
                    <Alert severity="error" action={
                            <BotonAccion
                                size="small"
                                color="inherit"
                                onClick={recargar}
                            >
                                Reintentar
                            </BotonAccion>
                        }
                    >
                        {error}
                    </Alert>
                </Tarjeta>
            )}

            {!cargando && !error && tickets.length === 0 && (
                <Tarjeta sx={{ p: 3 }}>
                    <EstadoVacio Icono={IconoPersonas} titulo={tituloVacio}
                        descripcion={mensajeVacio} accion={accionVacio}/>
                </Tarjeta>
            )}

            {!cargando && !error && tickets.length > 0 && (
                <>
                    <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                        <TablaTicketsAdmin tickets={tickets} seleccionadoId={seleccionadoId} onAbrir={setSeleccionadoId} />
                    </Box>

                    <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                        <TarjetasTicketsAdmin tickets={tickets} seleccionadoId={seleccionadoId} onAbrir={setSeleccionadoId}
                        />
                    </Box>
                </>
            )}

            {!cargando && !error && mostrarPaginacion && (
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}
                >
                    <Typography
                        sx={{
                            fontSize: '0.8125rem',
                            color: 'var(--color-texto-secundario)',
                        }}
                    >
                        Mostrando {desde}–{hasta} de {total}
                    </Typography>

                    <Pagination
                        count={totalPaginas}
                        page={pagina}
                        onChange={(_evento, nueva) => setPagina(nueva)}
                        color="primary"
                        size="small"
                    />
                </Stack>
            )}

            <DetalleTicketAdmin
                key={seleccionado?.idTicket}
                abierto={Boolean(seleccionado)}
                ticket={seleccionado}
                trabajadores={trabajadores}
                cargandoTrabajadores={cargandoTrabajadores}
                alCerrar={() => setSeleccionadoId(null)}
                alActualizar={recargar}
            />
        </Stack>
    )
}