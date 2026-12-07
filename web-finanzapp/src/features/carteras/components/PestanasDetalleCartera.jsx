import { Tab, Tabs } from '@mui/material'

const SECCIONES = [
  { valor: 'resumen', etiqueta: 'Resumen' },
  { valor: 'transacciones', etiqueta: 'Transacciones' },
  { valor: 'contribuyentes', etiqueta: 'Contribuyentes' },
  { valor: 'invitacion', etiqueta: 'Invitación QR' },
  { valor: 'pagos', etiqueta: 'Pagos recurrentes' },
  { valor: 'cierre', etiqueta: 'Cierre y balance' },
]

export default function PestanasDetalleCartera({ categoria, segmento, onCambiar }) {
  const sinPagos = categoria === 'Viaje' || categoria === 'Evento'
  const esHogar = categoria === 'Hogar'
  const secciones = SECCIONES.filter(
    (item) => (item.valor !== 'pagos' || !sinPagos) && (item.valor !== 'cierre' || !esHogar),
  )
  const seccion = secciones.some((item) => item.valor === segmento) ? segmento : 'resumen'

  return (
    <Tabs
      value={seccion}
      onChange={(_evento, valor) => onCambiar(valor)}
      variant="scrollable"
      allowScrollButtonsMobile
      sx={{ borderBottom: '1px solid var(--color-borde)' }}
    >
      {secciones.map((item) => (
        <Tab key={item.valor} value={item.valor} label={item.etiqueta} />
      ))}
    </Tabs>
  )
}
