import { IconoCasa, IconoEstrella, IconoOtro, IconoPin } from '../../../components/ui/Iconos.jsx'
const APARIENCIA = {
  Hogar: {
    fondo: 'var(--color-primario)',
    icono: 'var(--color-sobre-primario)',
    Icono: IconoCasa,
  },
  Viaje: {
    fondo: 'var(--color-secundario)',
    icono: 'var(--color-sobre-primario)',
    Icono: IconoPin,
  },
  Evento: {
    fondo: 'var(--color-acento)',
    icono: 'var(--paleta-petroleo)',
    Icono: IconoEstrella,
  },
  Otro: {
    fondo: 'var(--color-info)',
    icono: 'var(--color-sobre-primario)',
    Icono: IconoOtro,
  },
}

export function aparienciaCategoria(categoria) {
  return APARIENCIA[categoria] ?? APARIENCIA.Otro
}
