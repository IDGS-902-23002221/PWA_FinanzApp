import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import {
  IconoCamara,
  IconoEliminar,
  IconoEnviar,
  IconoHistorial,
  IconoMicrofono,
  IconoNuevo,
  IconoSinVoz,
  IconoVoz,
} from './IconosAsistente.jsx'
import {
  analizarTicket,
  confirmarPropuesta,
  eliminarHilo,
  enviarFlujo,
  enviarMensaje,
  listarHilos,
  obtenerHistorial,
} from '../services/asistenteApi.js'

const MENSAJES_PARA_SUGERIR_CHAT_NUEVO = 30
const HILO_GUARDADO = 'finanzapp_asistente_hilo'

const SUGERENCIAS = [
  '¿Qué carteras tengo activas?',
  'Resumen de mi cartera de este mes',
  'Registra un gasto de 250 en transporte',
]

function Burbuja({ mensaje, onConfirmar, confirmando }) {
  const esUsuario = mensaje.rol === 'usuario'
  const propuesta = mensaje.propuesta
  if (!mensaje.contenido && !propuesta) {
    return null
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: esUsuario ? 'flex-end' : 'flex-start' }}>
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          maxWidth: '85%',
          bgcolor: esUsuario ? 'primary.main' : 'grey.100',
          color: esUsuario ? 'primary.contrastText' : 'text.primary',
          whiteSpace: 'pre-wrap',
        }}
      >
        <Typography variant="body2">{mensaje.contenido}</Typography>
        {propuesta && (
          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            <Button
              size="small"
              variant="contained"
              disabled={confirmando}
              onClick={() => onConfirmar(propuesta.mensajeId, true)}
            >
              Confirmar
            </Button>
            <Button
              size="small"
              variant="outlined"
              disabled={confirmando}
              onClick={() => onConfirmar(propuesta.mensajeId, false)}
              sx={esUsuario ? { color: 'inherit', borderColor: 'currentColor' } : undefined}
            >
              No
            </Button>
          </Stack>
        )}
      </Paper>
    </Box>
  )
}

function ListaHilos({ hilos, hiloId, onAbrir, onEliminar, onNuevo }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Button startIcon={<IconoNuevo />} onClick={onNuevo} sx={{ m: 1.5 }}>
        Nuevo chat
      </Button>
      <List dense sx={{ overflowY: 'auto', flexGrow: 1 }}>
        {hilos.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1 }}>
            Todavía no hay chats.
          </Typography>
        )}
        {hilos.map((hilo) => (
          <ListItem
            key={hilo.id}
            disablePadding
            secondaryAction={
              <IconButton
                edge="end"
                size="small"
                aria-label={`Eliminar chat ${hilo.titulo}`}
                onClick={(evento) => {
                  evento.stopPropagation()
                  onEliminar(hilo)
                }}
              >
                <IconoEliminar fontSize="small" />
              </IconButton>
            }
          >
            <ListItemButton selected={hilo.id === hiloId} onClick={() => onAbrir(hilo.id)}>
              <ListItemText
                primary={hilo.titulo}
                primaryTypographyProps={{ variant: 'body2', noWrap: true }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  )
}

export default function PanelAsistente({ sx, onNuevoChat }) {
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('sm'))
  const [historialAbierto, setHistorialAbierto] = useState(false)
  const [hilos, setHilos] = useState([])
  const [hiloId, setHiloId] = useState(null)
  const [mensajes, setMensajes] = useState([])
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [escuchando, setEscuchando] = useState(false)
  const [voz, setVoz] = useState(false)
  const reconocimiento = useRef(null)
  const pidiendoPermiso = useRef(false)
  const fotoInput = useRef(null)
  const confirmandoRef = useRef(false)
  const fin = useRef(null)
  const sugerirNuevoChat = mensajes.length >= MENSAJES_PARA_SUGERIR_CHAT_NUEVO

  async function cargarHilos() {
    try {
      const lista = await listarHilos()
      setHilos(lista)
      return lista
    } catch {
      return []
    }
  }

  useEffect(() => {
    let vigente = true

    const iniciar = async () => {
      const lista = await cargarHilos()
      if (!vigente) return
      const guardado = localStorage.getItem(HILO_GUARDADO)
      const id = lista.some((hilo) => hilo.id === guardado) ? guardado : lista[0]?.id
      if (id) {
        await abrirHilo(id)
      }
    }

    iniciar()

    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  useEffect(() => () => reconocimiento.current?.abort?.(), [])

  async function dictar() {
    if (escuchando || pidiendoPermiso.current) {
      reconocimiento.current?.stop()
      return
    }
    const Reconocimiento = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Reconocimiento) {
      setAviso('Este navegador no tiene dictado por voz. Usa Chrome en Android o escritorio.')
      return
    }
    if (!window.isSecureContext) {
      setAviso('El dictado necesita HTTPS o localhost. Abre la app con conexión segura.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setAviso('Este navegador no tiene dictado por voz. Usa Chrome en Android o escritorio.')
      return
    }
    pidiendoPermiso.current = true
    setEscuchando(true)
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ audio: true })
      flujo.getTracks().forEach((pista) => pista.stop())
    } catch (fallo) {
      pidiendoPermiso.current = false
      setEscuchando(false)
      const codigo = fallo?.name ?? 'desconocido'
      setAviso(
        codigo === 'NotFoundError'
          ? 'No hay micrófono disponible en este dispositivo.'
          : codigo === 'NotAllowedError'
            ? 'Micrófono bloqueado. Revisa el candado junto a la dirección, permite Micrófono y recarga.'
            : `No se pudo abrir el micrófono (${codigo}).`,
      )
      return
    }
    pidiendoPermiso.current = false
    const actual = new Reconocimiento()
    reconocimiento.current = actual
    actual.lang = 'es-MX'
    actual.interimResults = false
    actual.maxAlternatives = 1
    setEscuchando(true)
    actual.onresult = (evento) => {
      setTexto(Array.from(evento.results).map((r) => r[0].transcript).join(' '))
    }
    actual.onend = () => {
      reconocimiento.current = null
      setEscuchando(false)
    }
    actual.onerror = (evento) => {
      reconocimiento.current = null
      setEscuchando(false)
      const codigo = evento.error ?? 'desconocido'
      setAviso(
        codigo === 'not-allowed'
          ? 'Permiso de micrófono denegado. Actívalo en el navegador.'
          : codigo === 'no-speech'
            ? 'No te escuché. Intenta de nuevo.'
            : codigo === 'network'
              ? 'Este navegador no trae el servicio de dictado. Usa Chrome o escribe el mensaje.'
              : `Falló el dictado (${codigo}). Intenta de nuevo.`,
      )
    }
    try {
      actual.start()
    } catch {
      reconocimiento.current = null
      setEscuchando(false)
      setAviso('Falló el dictado. Intenta de nuevo.')
    }
  }

  function hablar(contenido) {
    if (!voz || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const vozTexto = new SpeechSynthesisUtterance(contenido.replaceAll('*', ''))
    vozTexto.lang = 'es-MX'
    window.speechSynthesis.speak(vozTexto)
  }

  async function abrirHilo(id) {
    setHiloId(id)
    localStorage.setItem(HILO_GUARDADO, id)
    setHistorialAbierto(false)
    try {
      setMensajes(await obtenerHistorial(id))
    } catch (fallo) {
      setAviso(fallo.message)
    }
  }

  function nuevoChat() {
    setHiloId(null)
    localStorage.removeItem(HILO_GUARDADO)
    setMensajes([])
    setHistorialAbierto(false)
    onNuevoChat?.()
  }

  async function quitarHilo(hilo) {
    if (!window.confirm(`¿Eliminar "${hilo.titulo}"? Esta acción no se puede deshacer.`)) {
      return
    }

    try {
      await eliminarHilo(hilo.id)
      setHilos(await listarHilos())
      if (hiloId === hilo.id) {
        setHiloId(null)
        localStorage.removeItem(HILO_GUARDADO)
        setMensajes([])
      }
      setAviso('Chat eliminado')
    } catch (fallo) {
      setAviso(fallo.message)
    }
  }

  async function enviar(evento) {
    evento?.preventDefault()
    const limpio = texto.trim()
    if (!limpio || enviando) {
      return
    }
    if (!navigator.onLine) {
      setAviso('Sin conexión: el asistente necesita internet.')
      return
    }

    setTexto('')
    setEnviando(true)
    const provisional = `local-${Date.now()}-a`
    setMensajes((actual) => [
      ...actual,
      { id: `local-${Date.now()}-u`, rol: 'usuario', contenido: limpio },
      { id: provisional, rol: 'asistente', contenido: '' },
    ])

    let respuesta = null
    let corte = ''
    let acumulado = ''
    try {
      await enviarFlujo(limpio, hiloId, (tipo, datos) => {
        if (tipo === 'texto') {
          acumulado += datos.fragmento
          setMensajes((actual) =>
            actual.map((m) => (m.id === provisional ? { ...m, contenido: acumulado } : m)),
          )
        } else if (tipo === 'fin') {
          respuesta = datos
        } else if (tipo === 'error') {
          corte = datos.mensaje
        }
      })
    } catch (fallo) {
      corte = fallo.message
    }

    if (!respuesta && !acumulado) {
      // Si el servidor o un proxy no dejan pasar el flujo, se pide la respuesta completa.
      try {
        respuesta = await enviarMensaje(limpio, hiloId)
      } catch (fallo) {
        corte = fallo.message
      }
    }

    if (!respuesta) {
      setAviso(corte || 'No se pudo completar la respuesta.')
      setTexto(limpio)
      setMensajes((actual) => actual.filter((m) => !String(m.id).startsWith('local-')))
      setEnviando(false)
      return
    }

    setMensajes((actual) => [
      ...actual.filter((m) => !String(m.id).startsWith('local-')),
      { id: `local-${Date.now()}-u`, rol: 'usuario', contenido: limpio },
      respuesta,
    ])
    setEnviando(false)

    const lista = await listarHilos()
    setHilos(lista)
    const vigente = respuesta.hiloId ?? (!hiloId ? lista[0]?.id : hiloId)
    if (vigente && vigente !== hiloId) {
      setHiloId(vigente)
      localStorage.setItem(HILO_GUARDADO, vigente)
    }
    hablar(respuesta.contenido)
  }

  function leerImagen(archivo) {
    return new Promise((resolver, rechazar) => {
      const lector = new FileReader()
      lector.onload = () => {
        const imagen = new Image()
        imagen.onload = () => {
          const maximo = 1600
          const escala = Math.min(1, maximo / Math.max(imagen.width, imagen.height))
          const lienzo = document.createElement('canvas')
          lienzo.width = Math.round(imagen.width * escala)
          lienzo.height = Math.round(imagen.height * escala)
          lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
          resolver(lienzo.toDataURL('image/jpeg', 0.82))
        }
        imagen.onerror = () => rechazar(new Error('No pude leer la foto.'))
        imagen.src = lector.result
      }
      lector.onerror = () => rechazar(new Error('No pude leer la foto.'))
      lector.readAsDataURL(archivo)
    })
  }

  async function enviarFoto(evento) {
    const archivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!archivo || enviando) return
    if (!navigator.onLine) {
      setAviso('Sin conexión: el asistente necesita internet.')
      return
    }

    setEnviando(true)
    setAviso('')
    setMensajes((actual) => [
      ...actual,
      { id: `local-${Date.now()}-foto`, rol: 'usuario', contenido: '[foto de ticket]' },
      { id: `local-${Date.now()}-a`, rol: 'asistente', contenido: 'Leyendo el ticket…' },
    ])

    try {
      const imagen = await leerImagen(archivo)
      const respuesta = await analizarTicket(imagen, hiloId)
      setMensajes((actual) => [
        ...actual.filter((m) => !String(m.id).startsWith('local-')),
        { id: `local-${Date.now()}-foto`, rol: 'usuario', contenido: '[foto de ticket]' },
        respuesta,
      ])
      const lista = await listarHilos()
      setHilos(lista)
      if (respuesta.hiloId && respuesta.hiloId !== hiloId) {
        setHiloId(respuesta.hiloId)
        localStorage.setItem(HILO_GUARDADO, respuesta.hiloId)
      }
      hablar(respuesta.contenido)
    } catch (fallo) {
      setAviso(fallo.message)
      setMensajes((actual) => actual.filter((m) => !String(m.id).startsWith('local-')))
    } finally {
      setEnviando(false)
    }
  }

  async function confirmar(mensajeId, valor) {    if (confirmandoRef.current) {
      return
    }
    confirmandoRef.current = true
    setConfirmando(true)
    try {
      const respuesta = await confirmarPropuesta(mensajeId, valor)
      setMensajes((actual) => [
        ...actual.map((m) =>
          m.propuesta?.mensajeId === mensajeId ? { ...m, propuesta: null } : m,
        ),
        {
          id: `local-${Date.now()}-confirmacion`,
          rol: 'usuario',
          contenido: valor ? 'Sí, confirma la propuesta.' : 'No, cancela la propuesta.',
        },
        respuesta,
      ])
      hablar(respuesta.contenido)
    } catch (fallo) {
      setAviso(fallo.message)
    } finally {
      confirmandoRef.current = false
      setConfirmando(false)
    }
  }

  const lista = (
    <ListaHilos
      hilos={hilos}
      hiloId={hiloId}
      onAbrir={abrirHilo}
      onEliminar={quitarHilo}
      onNuevo={nuevoChat}
    />
  )

  return (
    <>
      <Box sx={{ display: 'flex', minHeight: 0, flexGrow: 1, ...sx }}>
        {!esMovil && (
          <Box
            sx={{
              width: 250,
              flexShrink: 0,
              borderRight: 1,
              borderColor: 'divider',
              minHeight: 0,
            }}
          >
            {lista}
          </Box>
        )}

        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {esMovil && (
            <Box sx={{ display: 'flex', gap: 1, px: 2, pt: 1 }}>
              <Button size="small" startIcon={<IconoHistorial />} onClick={() => setHistorialAbierto(true)}>
                Historial
              </Button>
              <Button size="small" startIcon={<IconoNuevo />} onClick={nuevoChat}>
                Nuevo chat
              </Button>
            </Box>
          )}
          <Stack spacing={1} sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
            {mensajes.length === 0 && (
              <>
                <Typography variant="body2" color="text.secondary">
                  Hola, soy el asistente. Dime qué registrar o en qué te ayudo:
                  un gasto, un ingreso, un ticket de soporte o tu resumen.
                  Nada se guarda sin tu confirmación.
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {SUGERENCIAS.map((sugerencia) => (
                    <Button
                      key={sugerencia}
                      size="small"
                      variant="outlined"
                      onClick={() => setTexto(sugerencia)}
                    >
                      {sugerencia}
                    </Button>
                  ))}
                </Stack>
              </>
            )}
            {mensajes.map((mensaje) => (
              <Burbuja
                key={mensaje.id}
                mensaje={mensaje}
                onConfirmar={confirmar}
                confirmando={confirmando}
              />
            ))}
            {enviando && <CircularProgress size={24} />}
            <div ref={fin} />
          </Stack>

          {sugerirNuevoChat && (
            <Alert
              severity="info"
              sx={{ mx: 2, mb: 1 }}
              action={
                <Button color="inherit" size="small" onClick={nuevoChat}>
                  Nuevo chat
                </Button>
              }
            >
              Este chat ya es largo. Abre uno nuevo para no perder el contexto.
            </Alert>
          )}

          {aviso && (
            <Alert severity="warning" onClose={() => setAviso('')} sx={{ mx: 2, mb: 1 }}>
              {aviso}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={enviar}
            sx={{ display: 'flex', gap: 1, p: 2, borderTop: 1, borderColor: 'divider' }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Ej. registra un gasto de 250 en transporte…"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <IconButton
              onClick={() => fotoInput.current?.click()}
              disabled={enviando}
              aria-label="Tomar foto de un ticket"
            >
              <IconoCamara />
            </IconButton>
            <input
              ref={fotoInput}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={enviarFoto}
            />
            <IconButton onClick={dictar} color={escuchando ? 'error' : 'default'} aria-label="Dictar por voz">
              <IconoMicrofono />
            </IconButton>
            <IconButton
              onClick={() => {
                setVoz((actual) => !actual)
                if (voz) window.speechSynthesis?.cancel()
              }}
              aria-label="Leer respuestas en voz alta"
            >
              {voz ? <IconoVoz color="primary" /> : <IconoSinVoz />}
            </IconButton>
            <IconButton type="submit" color="primary" disabled={enviando || !texto.trim()} aria-label="Enviar">
              <IconoEnviar />
            </IconButton>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ px: 2, pb: 1.5 }}>
            El asistente necesita internet. Nada se guarda sin tu confirmación.
          </Typography>
        </Box>
      </Box>

      <Drawer anchor="left" open={historialAbierto} onClose={() => setHistorialAbierto(false)}>
        <Box sx={{ width: 280, height: '100%' }} role="presentation">
          {lista}
        </Box>
      </Drawer>
    </>
  )
}
