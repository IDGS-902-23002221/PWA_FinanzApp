import { useState } from 'react'
import {
  Alert,
  Box,
  Pagination,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import EncabezadoPagina from '../../../components/organisms/EncabezadoPagina.jsx'
import Cargando from '../../../components/molecules/Cargando.jsx'
import EstadoVacio from '../../../components/molecules/EstadoVacio.jsx'
import useBuzonComentarios from '../hooks/useBuzonComentarios.js'
import ComentarioCard from '../components/ComentarioCard.jsx'

const PESTANAS = [
  { valor: 'PENDIENTE', texto: 'Pendientes' },
  { valor: 'EN_PROCESO', texto: 'En proceso' },
  { valor: 'COMPLETADO', texto: 'Completados' },
]

export default function BuzonComentarios() {
  const buzon = useBuzonComentarios()
  const [pestana, setPestana] = useState(0)

  const cambiarPestana = (_evento, indice) => {
    setPestana(indice)
    buzon.limpiarMensaje()
    buzon.seleccionarEstado(PESTANAS[indice].valor)
  }

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Buzón de comentarios"
        descripcion="Revisa los comentarios recibidos y actualiza su seguimiento."
      />

      <Box sx={{ borderBottom: 1, borderColor: 'var(--color-borde)' }}>
        <Tabs
          value={pestana}
          onChange={cambiarPestana}
          variant="scrollable"
          allowScrollButtonsMobile
          aria-label="Filtrar comentarios por estado"
        >
          {PESTANAS.map((opcion) => (
            <Tab key={opcion.valor} label={opcion.texto} />
          ))}
        </Tabs>
      </Box>

      {buzon.mensaje && (
        <Alert severity="success" onClose={buzon.limpiarMensaje}>
          {buzon.mensaje}
        </Alert>
      )}

      {buzon.error && <Alert severity="error">{buzon.error}</Alert>}

      {buzon.cargando ? (
        <Cargando variante="tarjetas" tarjetas={3} />
      ) : buzon.comentarios.length ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', },
            alignItems: 'stretch',
            gap: 2,
          }}
        >
          {buzon.comentarios.map((comentario) => (
            <ComentarioCard
              key={comentario.idComentario}
              comentario={comentario}
              actualizando={buzon.actualizandoId === comentario.idComentario}
              onCambiarEstado={buzon.actualizarEstado}
            />
          ))}
        </Box>
      ) : (
        <EstadoVacio
          titulo={`No hay comentarios ${PESTANAS[pestana].texto.toLowerCase()}`}
          descripcion="Cuando haya comentarios en este estado, aparecerán aquí."
        />
      )}

      {buzon.paginacion.totalPaginas > 1 && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography sx={{ color: 'var(--color-texto-secundario)', fontSize: '0.875rem' }}>
            {buzon.paginacion.total} comentarios
          </Typography>
          <Pagination
            count={buzon.paginacion.totalPaginas}
            page={buzon.pagina}
            onChange={(_evento, pagina) => buzon.setPagina(pagina)}
            color="primary"
          />
        </Stack>
      )}
    </Stack>
  )
}
