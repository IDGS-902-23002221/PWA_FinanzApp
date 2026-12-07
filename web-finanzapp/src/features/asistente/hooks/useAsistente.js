import { useEffect, useRef, useState } from 'react'
import { MENSAJES_PARA_SUGERIR_CHAT_NUEVO, HILO_GUARDADO } from '../constantes/constants.js'
import {
  analizarTicket,
  confirmarPropuesta,
  eliminarHilo,
  enviarFlujo,
  listarHilos,
  obtenerHistorial,
} from '../services/asistenteApi.js'

// Estado y acciones del chat. Los componentes solo dibujan.
export default function useAsistente({ onNuevoChat } = {}) {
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
  const enviandoRef = useRef(false)
  const confirmandoRef = useRef(false)
  const sugerirNuevoChat = mensajes.length >= MENSAJES_PARA_SUGERIR_CHAT_NUEVO

  async function cargarHilos() {
    try {
      const lista = await listarHilos()
      setHilos(lista)
      return lista
    } catch (fallo) {
      setAviso(fallo.message || 'No pude cargar tus chats.')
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
      if (id) await abrirHilo(id)
    }

    iniciar()
    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => () => reconocimiento.current?.abort?.(), [])

  function recordarHilo(id) {
    if (id) localStorage.setItem(HILO_GUARDADO, id)
    else localStorage.removeItem(HILO_GUARDADO)
  }

  function hablar(contenido) {
    if (!voz || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const vozTexto = new SpeechSynthesisUtterance(contenido.replaceAll('*', ''))
    vozTexto.lang = 'es-MX'
    window.speechSynthesis.speak(vozTexto)
  }

  function alternarVoz() {
    setVoz((actual) => {
      if (actual) window.speechSynthesis?.cancel()
      return !actual
    })
  }

  async function abrirHilo(id) {
    setHiloId(id)
    recordarHilo(id)
    try {
      setMensajes(await obtenerHistorial(id))
    } catch (fallo) {
      setAviso(fallo.message)
    }
  }

  function nuevoChat() {
    setHiloId(null)
    recordarHilo(null)
    setMensajes([])
    setAviso('')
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
        setMensajes([])
        setHiloId(null)
        recordarHilo(null)
      }
    } catch (fallo) {
      setAviso(fallo.message)
    }
  }

  function fijarHilo(respuesta) {
    if (respuesta.hiloId && respuesta.hiloId !== hiloId) {
      setHiloId(respuesta.hiloId)
      recordarHilo(respuesta.hiloId)
    }
  }

  async function enviar(evento) {
    evento?.preventDefault()
    const limpio = texto.trim()
    if (!limpio || enviandoRef.current) return
    enviandoRef.current = true
    if (!navigator.onLine) {
      setAviso('Sin conexión: el asistente necesita internet.')
      return
    }

    setTexto('')
    setAviso('')
    setEnviando(true)
    const idsPrevios = new Set(hilos.map((hilo) => hilo.id))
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

    if (!respuesta) {
      // El servidor ya guardó el mensaje y creó el hilo antes de llamar al
      // modelo: se recarga desde la base en vez de reenviar, que creaba un
      // segundo hilo con el mismo texto.
      setAviso(corte || 'La respuesta llegó incompleta. Revisa lo recibido y reintenta.')
      const lista = await cargarHilos()
      const id = hiloId ?? lista.find((hilo) => !idsPrevios.has(hilo.id))?.id
      if (id) {
        await abrirHilo(id)
        if (acumulado) {
          setMensajes((actual) => [
            ...actual,
            { id: `local-${Date.now()}-parcial`, rol: 'asistente', contenido: acumulado },
          ])
        }
      } else {
        setTexto(limpio)
        setMensajes((actual) => actual.filter((m) => !String(m.id).startsWith('local-')))
      }
      setEnviando(false)
      enviandoRef.current = false
      return
    }

    setMensajes((actual) => [
      ...actual.filter((m) => !String(m.id).startsWith('local-')),
      { id: `local-${Date.now()}-u`, rol: 'usuario', contenido: limpio },
      respuesta,
    ])
    setEnviando(false)
    enviandoRef.current = false
    fijarHilo(respuesta)
    setHilos(await listarHilos())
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

  async function enviarFoto(archivo) {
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
      fijarHilo(respuesta)
      setHilos(await listarHilos())
      hablar(respuesta.contenido)
    } catch (fallo) {
      setAviso(fallo.message)
      setMensajes((actual) => actual.filter((m) => !String(m.id).startsWith('local-')))
    } finally {
      setEnviando(false)
    }
  }

  async function confirmar(mensajeId, valor) {
    if (confirmandoRef.current) return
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

  async function dictar() {
    if (escuchando || pidiendoPermiso.current) {
      reconocimiento.current?.stop()
      return
    }
    const Reconocimiento = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Reconocimiento || !navigator.mediaDevices?.getUserMedia) {
      setAviso('Este navegador no tiene dictado por voz. Usa Chrome en Android o escritorio.')
      return
    }
    if (!window.isSecureContext) {
      setAviso('El dictado necesita HTTPS o localhost. Abre la app con conexión segura.')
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
    actual.start()
  }

  return {
    hilos,
    hiloId,
    mensajes,
    texto,
    enviando,
    confirmando,
    aviso,
    escuchando,
    voz,
    sugerirNuevoChat,
    setTexto,
    cerrarAviso: () => setAviso(''),
    abrirHilo,
    nuevoChat,
    quitarHilo,
    enviar,
    enviarFoto,
    confirmar,
    dictar,
    alternarVoz,
  }
}
