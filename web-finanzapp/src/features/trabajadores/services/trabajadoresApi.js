import { clienteHttp } from '../../../services/clienteHttp.js'

// normaliza los campos que vienen del formulario
function normalizarTrabajador(datos) {
    const { nombreUsuario, apaterno, amaterno, correo } = datos

    return {
        nombreUsuario: nombreUsuario.trim(),
        apaterno: apaterno.trim(),
        amaterno: (amaterno ?? '').trim(),
        correo: correo.trim().toLowerCase(),
    }
}

// lista trabajadores activos con sus tickets asignados
export async function listarTrabajadores({ pagina =1, porPagina = 10, estado = 'ACTIVO'} = {}) {
    
    const params = new URLSearchParams({
        pagina: String(pagina),
        porPagina: String(porPagina),
        estado
    })

    const { data, paginacion } = await clienteHttp.get(`/admin/trabajadores?${params.toString()}`)

    const trabajadores = data?.trabajadores ?? []

    return { trabajadores, paginacion }
}

// crea un trabajador y devuelve la contrasenia temporal
export async function crearTrabajador(datos) {
    const { data } = await clienteHttp.post('/admin/trabajadores',normalizarTrabajador(datos))

    return data
}

// actualiza los datos basicos del trabajador
export async function editarTrabajador(idUsuario, datos) {
    const { data } = await clienteHttp.put(`/admin/trabajadores/${idUsuario}`,normalizarTrabajador(datos))

    return data.trabajador
}

// baja logica
export async function eliminarTrabajador(idUsuario) {
    await clienteHttp.delete(`/admin/trabajadores/${idUsuario}`)
}

// reactiva un trabajador inactivo
export async function activarTrabajador(idUsuario) {
    const { data } = await clienteHttp.post(`/admin/trabajadores/${idUsuario}/activar`, {})

    return data
}
