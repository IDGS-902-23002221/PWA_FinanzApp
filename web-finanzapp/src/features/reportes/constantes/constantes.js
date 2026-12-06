// Etiquetas para mostrar los tipos de cartera.
export const ETIQUETAS_TIPO = {
  HOGAR: 'Hogar',
  VIAJE: 'Viaje',
  EVENTO: 'Evento',
  OTRO: 'Otro',
}

// Orden en el que aparecen los tipos.
export const ORDEN_TIPOS = ['HOGAR', 'VIAJE', 'EVENTO', 'OTRO']

// Opciones de periodo que verá el usuario.
export const PRESETS = [
  { valor: 'mes', etiqueta: 'Último mes' },
  { valor: '3m', etiqueta: 'Últimos 3 meses' },
  { valor: '6m', etiqueta: 'Últimos 6 meses' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
]

// Valores iniciales de los filtros.
export const FILTROS_INICIALES = {
  tipo: '',
  carteraId: '',
  preset: '',
  fechaInicio: '',
  fechaFin: '',
}