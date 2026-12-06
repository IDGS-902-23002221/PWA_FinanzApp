import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Dialog, DialogContent, DialogTitle, Fab, IconButton, Typography, useMediaQuery } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import PanelAsistente from './PanelAsistente.jsx'
import { IconoAsistente, IconoCerrar, IconoExpandir } from './IconosAsistente.jsx'

const POSICION_BURBUJA = 'finanzapp-asistente-burbuja-pos'

export default function BurbujaAsistente() {
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('sm'))
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [pos, setPos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(POSICION_BURBUJA)) ?? { x: 0, y: 0 }
    } catch {
      return { x: 0, y: 0 }
    }
  })
  const arrastre = useRef(null)
  const burbuja = useRef(null)

  function limitar(nueva) {
    const lado = burbuja.current?.offsetWidth ?? 56
    const movil = window.innerWidth < 600
    const arriba = (movil ? 56 : 64) + 8
    const abajo = movil ? 76 : 24
    const izquierda = (window.innerWidth < 900 ? 0 : 235) + 8
    const margen = 8
    const normalX = window.innerWidth - 16 - lado
    return {
      x: Math.min(Math.max(nueva.x, izquierda - normalX), window.innerWidth - margen - lado - normalX),
      y: Math.min(Math.max(nueva.y, arriba + abajo + lado - window.innerHeight), abajo - margen),
    }
  }

  useEffect(() => {
    const alCambiar = () => setPos((actual) => limitar(actual))
    window.addEventListener('resize', alCambiar)
    return () => window.removeEventListener('resize', alCambiar)
  }, [])

  function soltarBurbuja(evento) {
    const inicio = arrastre.current
    arrastre.current = null
    if (!inicio) return
    const movido = Math.hypot(evento.clientX - inicio.x, evento.clientY - inicio.y)
    const nueva = { x: inicio.dx + evento.clientX - inicio.x, y: inicio.dy + evento.clientY - inicio.y }
    if (movido < 6) {
      setAbierto(true)
      return
    }
    const limitada = limitar(nueva)
    setPos(limitada)
    try {
      localStorage.setItem(POSICION_BURBUJA, JSON.stringify(limitada))
    } catch {
      // Sin almacenamiento: la posición solo dura la sesión.
    }
  }

  function irPantallaCompleta() {
    setAbierto(false)
    navegar('/asistente')
  }

  if (ubicacion.pathname.startsWith('/asistente')) {
    return null
  }

  return (
    <>
      <Fab
        color="primary"
        aria-label="Hablar con el asistente"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          arrastre.current = { x: e.clientX, y: e.clientY, dx: pos.x, dy: pos.y }
        }}
        onPointerMove={(e) => {
          const inicio = arrastre.current
          if (!inicio || e.buttons !== 1) return
          setPos(limitar({ x: inicio.dx + e.clientX - inicio.x, y: inicio.dy + e.clientY - inicio.y }))
        }}
        onPointerUp={soltarBurbuja}
        ref={burbuja}
        sx={{
          position: 'fixed',
          bottom: { xs: 76, sm: 24 },
          right: 16,
          transform: `translate(${pos.x}px, ${pos.y}px)`,
          touchAction: 'none',
          zIndex: (t) => t.zIndex.drawer + 2,
        }}
      >
        <IconoAsistente />
      </Fab>

      <Dialog
        open={abierto}
        onClose={() => setAbierto(false)}
        fullWidth
        maxWidth="md"
        fullScreen={esMovil}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconoAsistente color="primary" />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Asistente
          </Typography>
          <IconButton size="small" onClick={irPantallaCompleta} aria-label="Abrir en pantalla completa">
            <IconoExpandir />
          </IconButton>
          <IconButton size="small" onClick={() => setAbierto(false)} aria-label="Cerrar">
            <IconoCerrar />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: '68vh' }}>
          <PanelAsistente sx={{ height: '100%' }} />
        </DialogContent>
      </Dialog>
    </>
  )
}
