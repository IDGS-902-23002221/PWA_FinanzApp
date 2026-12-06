import { useState } from 'react'
import { Alert, Dialog, DialogActions, DialogContent, DialogContentText, Pagination, Snackbar, Stack, Typography} from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import DialogoTitulo from '../../../components/molecules/DialogoTitulo.jsx'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import BotonAccion from '../../../components/atoms/BotonAccion.jsx'
import { IconoMas, IconoPersonas } from '../../../components/ui/Iconos.jsx'
import FormularioTicket from '../components/FormularioTicket.jsx'
import DetalleTicket from '../components/DetalleTicket.jsx'
import DialogoEditarTicket from '../components/DialogoEditarTicket.jsx'
import FiltrosTicketsCliente from '../components/FiltrosTicketsCliente.jsx'
import ItemTicket from '../components/ItemTicket.jsx'
import useMisTickets from '../hooks/useMisTickets.js'
import { eliminarTicket } from '../services/soporteApi.js'


export default function MisTickets(){
    const { filtro, texto, pagina, tickets, paginacion, cargando, error, porPagina, setTexto, setPagina, cambiarFiltro, recargar} = useMisTickets()

    const [formularioAbierto, setFormularioAbierto] = useState(false)
    const [seleccionado, setSeleccionado] = useState(null)
    const [editando, setEditando] = useState(null)
    const [borrando, setBorrando] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [aviso, setAviso] = useState(null)

    const sinFiltro = filtro === ''
    const tituloVacio = sinFiltro ? 'Aún no tienes reportes' : 'No hay reportes con ese estado'
    const mensajeVacio = sinFiltro ? 'Cuéntanos si algo no funciona o tienes una duda.' : 'Prueba con otro filtro.'

    const accionVacio = sinFiltro ? (
        <BotonAccion
        startIcon={<IconoMas sx={{ fontSize: 16 }} />}
        onClick={() => setFormularioAbierto(true)}
        >
            Nuevo reporte
        </BotonAccion>
    ) : (
        <BotonAccion variant="outlined" onClick={() => cambiarFiltro('')}>
            Ver todos
        </BotonAccion>
    )

    const totalPaginas = paginacion.totalPaginas
    const desde = paginacion.total === 0 ? 0 : (pagina - 1) * porPagina + 1
    const hasta = Math.min(pagina * porPagina, paginacion.total)
    const mostrarPaginacion = totalPaginas > 1

    function alCrear(ticket){
        setFormularioAbierto(false)
        setAviso({
            severidad: 'success',
            texto: ticket?.idTicket ? `El reporte #${ticket.idTicket} se creó. Ya puedes seguirlo aquí.` : 'Tu reporte se creó correctamente.'})
        cambiarFiltro('')
        recargar()
    }

    function abrirEdicion(ticket) {
        setSeleccionado(null)
        setEditando(ticket)
    }

    function alGuardarEdicion(actualizado) {
        setEditando(null)
        setAviso({
        severidad: 'success',
        texto: `El reporte #${actualizado.idTicket} se actualizó.`,
        })
        recargar()
    }

    async function confirmarBorrado(){
        if (!borrando || eliminando) return

        setEliminando(true)

        try{
            await eliminarTicket(borrando.idTicket)
            setAviso({
                severidad: 'success',
                texto: `El reporte #${borrando.idTicket} se eliminó.`,
            })
            setBorrando(null)

            if (tickets.length === 1 && pagina > 1) {
                setPagina(pagina - 1)
            } else {
                recargar()
            }
        }catch(fallo){
            setAviso({
                severidad: 'error',
                texto: fallo.message || 'No se pudo eliminar el reporte.',
            })
        }finally {
            setEliminando(false)
        }
    }

    return(
        <Stack spacing={3}>
            <EncabezadoPagina titulo="Soporte" descripcion="Reporta un problema y da seguimiento a tus solicitudes.">
                <BotonAccion startIcon={<IconoMas sx={{ fontSize: 16 }} />}  onClick={() => setFormularioAbierto(true)}
                >
                    Nuevo reporte
                </BotonAccion>
            </EncabezadoPagina>

            <Stack spacing={1.5}>
                <Typography variant="h2">Mis reportes</Typography>
                <FiltrosTicketsCliente filtro={filtro} texto={texto} cargando={cargando} error={error} total={paginacion.total} onFiltro={cambiarFiltro} onTexto={setTexto} />
            </Stack>

            <Tarjeta sx={{ p: 3 }}>
                {cargando && <Cargando variante="lista" filas={4} />}

                {!cargando && error && (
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
                )}

                {!cargando && !error && tickets.length === 0 && (
                <EstadoVacio Icono={IconoPersonas} titulo={tituloVacio}   descripcion={mensajeVacio} accion={accionVacio}/>
                )}

                {!cargando && !error && tickets.length > 0 && (
                <Stack spacing={1.5}>
                    {tickets.map((ticket) => (
                        <ItemTicket key={ticket.idTicket} ticket={ticket} onAbrir={setSeleccionado}/>
                    ))}
                </Stack>
                )}

                {!cargando && !error && mostrarPaginacion && (
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    sx={{alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mt: 2.5}}
                >
                    <Typography
                    sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-secundario)'}}
                    >
                        Mostrando {desde}–{hasta} de {paginacion.total}
                    </Typography>

                    <Pagination count={totalPaginas} page={pagina} onChange={(_evento, nueva) => setPagina(nueva)} color="primary" size="small"/>
                </Stack>
                )}
            </Tarjeta>

            <Dialog open={formularioAbierto} onClose={() => setFormularioAbierto(false)} fullWidth maxWidth="sm"
            >
                <DialogoTitulo alCerrar={() => setFormularioAbierto(false)}>
                    Nuevo reporte
                </DialogoTitulo>
                <DialogContent dividers>
                    <FormularioTicket alCrear={alCrear} />
                </DialogContent>
            </Dialog>

            <DetalleTicket key={seleccionado?.idTicket} abierto={Boolean(seleccionado)} alCerrar={() => setSeleccionado(null)} ticket={seleccionado} alEditar={abrirEdicion} alEliminar={setBorrando} alResponder={recargar}
            />

            <DialogoEditarTicket
                key={editando?.idTicket}
                abierto={Boolean(editando)}
                ticket={editando}
                alCerrar={() => setEditando(null)}
                alGuardar={alGuardarEdicion}
            />

            <Dialog
                open={Boolean(borrando)}
                onClose={() => (eliminando ? null : setBorrando(null))}
                maxWidth="xs"
                fullWidth
            >
                <DialogoTitulo alCerrar={() => setBorrando(null)}>
                    Eliminar reporte
                </DialogoTitulo>
                
                <DialogContent>
                    <DialogContentText>
                        ¿Seguro que quieres eliminar el reporte #{borrando?.idTicket}? Esta
                        acción no se puede deshacer.
                    </DialogContentText>
                </DialogContent>

                <DialogActions>
                    <BotonAccion
                        variant="text"
                        onClick={() => setBorrando(null)}
                        disabled={eliminando}
                    >
                        Cancelar
                    </BotonAccion>

                    <BotonAccion
                        color="error"
                        onClick={confirmarBorrado}
                        cargando={eliminando}
                        textoCargando="Eliminando..."
                    >
                        Eliminar
                    </BotonAccion>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={Boolean(aviso)}
                autoHideDuration={4000}
                onClose={() => setAviso(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                severity={aviso?.severidad ?? 'success'}
                onClose={() => setAviso(null)}
                variant="filled"
                >
                {aviso?.texto}
                </Alert>
            </Snackbar>
        </Stack>
    )
}

