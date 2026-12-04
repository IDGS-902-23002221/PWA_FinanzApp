import { IconoCalendario, IconoEstrella, IconoPersonas } from '../../../components/ui/Iconos.jsx'

export const APK_URL = import.meta.env.VITE_APK_URL || 'https://github.com/IDGS-802-23002541/FinanzApp/releases/latest/download/finanzapp.apk'
export const VIDEO_DEMO = 'https://videos.pexels.com/video-files/6700653/6700653-hd_1280_720_25fps.mp4'
export const POSTER_DEMO = 'https://images.pexels.com/videos/6700653/accountant-accounting-adult-banknote-6700653.jpeg?auto=compress&cs=tinysrgb&w=1280'

export const PETROLEO = 'var(--paleta-petroleo)'
export const BLANCO = 'var(--paleta-blanco)'
export const TEXTO_SOBRE_OSCURO = 'rgba(255, 255, 255, 0.72)'
export const BORDE_SOBRE_OSCURO = 'rgba(255, 255, 255, 0.16)'
export const FONDO_HOVER_OSCURO = 'rgba(255, 255, 255, 0.08)'

export const ENLACES_NAV = [
  { texto: 'Producto', href: '#producto' },
  { texto: 'Ejemplos', href: '#ejemplos' },
  { texto: 'Dudas', href: '#dudas' },
  { texto: 'Contacto', href: '#contacto' },
]

export const contenedor = {
  width: '100%',
  maxWidth: 1120,
  mx: 'auto',
  px: { xs: 2.5, md: 4 },
}

export const sxTarjeta = {
  height: '100%',
  p: { xs: 2.5, md: 3 },
  backgroundColor: 'var(--color-superficie)',
  border: '1px solid var(--color-borde)',
  borderRadius: 'var(--radio-lg)',
  transition: 'border-color 0.2s ease, transform 0.2s ease',
  '&:hover': {
    borderColor: 'var(--color-borde-fuerte)',
    transform: 'translateY(-2px)',
  },
}

export const sxEncabezado = { maxWidth: 680 }
export const BENEFICIOS = [
  {
    titulo: 'Invita con QR',
    Icono: IconoPersonas,
    texto: 'Suma a quien quieras con una clave de 8 caracteres.',
    detalle: 'Ideal para familias y grupos de amigos.',
  },
  {
    titulo: 'Ve tus gastos claros',
    Icono: IconoEstrella,
    texto: 'Gráficas por mes y por categoría, sin hojas de cálculo.',
    detalle: 'Filtra por periodo y compara tus meses.',
  },
  {
    titulo: 'Cierra con balance',
    Icono: IconoCalendario,
    texto: 'Al terminar el viaje o evento, obtén el balance por persona.',
    detalle: 'Con liquidación sugerida para cada quien.',
  },
]

export const PASOS = [
  {
    numero: '1',
    titulo: 'Crea tu cartera',
    texto: 'Elige si es de hogar, viaje o evento y define su presupuesto.',
  },
  {
    numero: '2',
    titulo: 'Invita y registra',
    texto: 'Comparte el QR y anoten ingresos y gastos desde web o móvil.',
  },
  {
    numero: '3',
    titulo: 'Cierra y reparte',
    texto: 'Consulta el balance por persona y liquida sin discusiones.',
  },
]

export const PREGUNTAS = [
  {
    pregunta: '¿Necesito instalar la app para usarla?',
    respuesta:
      'No. Puedes administrar tus carteras desde la versión web en cualquier navegador, sin descargar nada. La app móvil es opcional y está pensada para el día a día: registrar gastos más rápido, unirte a una cartera con código QR y recibir notificaciones de cada movimiento.',
  },
  {
    pregunta: '¿Cómo se unen otras personas a mi cartera?',
    respuesta:
      'El propietario genera la invitación desde el detalle de la cartera; incluye un código QR y una clave de 8 caracteres. Quien la reciba puede escanear el QR o escribir la clave para unirse como colaborador y empezar a registrar movimientos. Si hace falta, el propietario puede generar una invitación nueva y la anterior deja de funcionar.',
  },
  {
    pregunta: '¿Puedo usar FinanzApp para un viaje o un evento?',
    respuesta:
      'Sí. Las carteras de tipo Viaje y Evento manejan fechas y presupuesto, y se pueden cerrar cuando termina el plan. Al cerrarlas se calcula el balance total, el desglose por categoría y el total por participante, con una liquidación sugerida. Después la cartera queda en solo lectura para consultar el historial o descargar su reporte.',
  },
  {
    pregunta: '¿Qué pasa si elimino a un colaborador?',
    respuesta:
      'El colaborador pierde el acceso de inmediato y deja de recibir notificaciones de esa cartera, pero su registro y las transacciones que haya hecho se conservan con su autor para no alterar los saldos ni el historial. Si más adelante lo necesitas, puedes volver a invitarlo con una nueva invitación y unirse de nuevo.',
  },
]

export const COMPARATIVA = [
  {
    titulo: 'Versión web',
    etiqueta: 'Para administrar',
    items: [
      'Panel completo desde el navegador',
      'Reportes y estadísticas detalladas',
      'Gestión de trabajadores y tickets',
    ],
  },
  {
    titulo: 'Versión móvil',
    etiqueta: 'Para el día a día',
    items: [
      'Registra gastos en segundos',
      'Únete a carteras con código QR',
      'Notificaciones de cada movimiento',
    ],
  },
]

export const EJEMPLOS = [
  {
    titulo: 'Cartera personal',
    ilustracion: 'hogar',
    descripcion:
      'Controla la despensa, los servicios y tu presupuesto mensual en un solo lugar.',
    ejemplos: ['Renta y servicios', 'Súper y despensa', 'Ahorro del mes'],
  },
  {
    titulo: 'Cartera compartida',
    ilustracion: 'compartida',
    descripcion:
      'Organiza los gastos de casa o de la oficina y ve quién aportó y quién gastó.',
    ejemplos: ['Gastos del hogar', 'Fondo común', 'Liquidación por persona'],
  },
  {
    titulo: 'Evento o viaje',
    ilustracion: 'viaje',
    descripcion:
      'Junta los gastos de una fecha especial y cierra la cartera con su balance final.',
    ejemplos: ['Viaje con amigos', 'Cumpleaños', 'Posada o boda'],
  },
]

export const DATOS = [
  { valor: '3', texto: 'tipos de cartera' },
  { valor: '8', texto: 'caracteres en la clave de invitación' },
  { valor: '100%', texto: 'en línea, sin hojas de cálculo' },
]

export const MOVIMIENTOS = [
  { nombre: 'Hospedaje', fecha: '12/11/2026', monto: -1800, tipo: 'GASTO' },
  { nombre: 'Aportación Ana', fecha: '13/11/2026', monto: 2500, tipo: 'INGRESO' },
  { nombre: 'Comida', fecha: '14/11/2026', monto: -650, tipo: 'GASTO' },
]
