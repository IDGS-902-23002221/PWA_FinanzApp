import { useRef, useState } from 'react'
import { Box, Button, Drawer, IconButton, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import useAsistente from '../hooks/useAsistente.js'
import { capitalizar } from '../utils/texto.js'
import Conversacion from './Conversacion.jsx'
import EntradaAsistente from './EntradaAsistente.jsx'
import ListaHilos from './ListaHilos.jsx'
import { IconoAsistente, IconoHistorial, IconoNuevo } from './IconosAsistente.jsx'

export default function PanelAsistente({ sx, onNuevoChat }) {
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))
  const [historialAbierto, setHistorialAbierto] = useState(false)
  const archivo = useRef(null)
  const asistente = useAsistente({
    onNuevoChat: () => {
      setHistorialAbierto(false)
      onNuevoChat?.()
    },
  })

  const hilo = asistente.hilos.find((item) => item.id === asistente.hiloId)

  function pedirFoto() {
    archivo.current?.click()
  }

  const lista = (
    <ListaHilos
      hilos={asistente.hilos}
      hiloId={asistente.hiloId}
      onAbrir={(id) => {
        asistente.abrirHilo(id)
        setHistorialAbierto(false)
      }}
      onEliminar={asistente.quitarHilo}
      onNuevo={asistente.nuevoChat}
    />
  )

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          height: '100%',
          minHeight: 0,
          backgroundColor: 'var(--color-fondo)',
          ...sx,
        }}
      >
        {!esMovil && (
          <Box
            sx={{
              width: 264,
              flexShrink: 0,
              minHeight: 0,
              borderRight: '1px solid var(--color-borde)',
              backgroundColor: 'var(--color-superficie)',
            }}
          >
            {lista}
          </Box>
        )}

        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: { xs: 2, sm: 3 },
              py: 1.75,
              borderBottom: '1px solid var(--color-borde)',
              backgroundColor: 'var(--color-superficie)',
            }}
          >
            <IconoAsistente sx={{ fontSize: 20, color: 'var(--color-primario)' }} />
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography noWrap sx={{ fontSize: '0.9rem', fontWeight: 700 }}>
                {hilo?.titulo ? capitalizar(hilo.titulo) : 'Nueva conversación'}
              </Typography>
              <Typography
                noWrap
                sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}
              >
                Gasta menos tiempo registrando; yo hago las cuentas.
              </Typography>
            </Box>

            {esMovil && (
              <>
                <IconButton
                  size="small"
                  aria-label="Ver historial de chats"
                  onClick={() => setHistorialAbierto(true)}
                >
                  <IconoHistorial sx={{ fontSize: 20 }} />
                </IconButton>
                <IconButton
                  size="small"
                  aria-label="Nuevo chat"
                  onClick={asistente.nuevoChat}
                >
                  <IconoNuevo sx={{ fontSize: 20 }} />
                </IconButton>
              </>
            )}
          </Box>

          <Conversacion
            mensajes={asistente.mensajes}
            enviando={asistente.enviando}
            aviso={asistente.aviso}
            onCerrarAviso={asistente.cerrarAviso}
            onConfirmar={asistente.confirmar}
            confirmando={asistente.confirmando}
            onSugerencia={asistente.setTexto}
            onFoto={pedirFoto}
            sugerirNuevoChat={asistente.sugerirNuevoChat}
            onNuevoChat={asistente.nuevoChat}
          />

          <EntradaAsistente
            texto={asistente.texto}
            onTexto={asistente.setTexto}
            onEnviar={asistente.enviar}
            onFoto={pedirFoto}
            onDictar={asistente.dictar}
            escuchando={asistente.escuchando}
            voz={asistente.voz}
            onVoz={asistente.alternarVoz}
            enviando={asistente.enviando}
          />
        </Box>
      </Box>

      <input
        ref={archivo}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(evento) => {
          const elegido = evento.target.files?.[0]
          evento.target.value = ''
          asistente.enviarFoto(elegido)
        }}
      />

      <Drawer
        anchor="left"
        open={historialAbierto}
        onClose={() => setHistorialAbierto(false)}
        slotProps={{ paper: { sx: { width: 288 } } }}
      >
        <Box sx={{ height: '100%' }} role="presentation">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1.5,
              borderBottom: '1px solid var(--color-borde)',
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>Tus chats</Typography>
            <Button size="small" onClick={() => setHistorialAbierto(false)}>
              Cerrar
            </Button>
          </Box>
          {lista}
        </Box>
      </Drawer>
    </>
  )
}
