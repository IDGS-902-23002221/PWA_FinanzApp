import { useMediaQuery, useTheme } from '@mui/material'
import TarjetasTransacciones from './TarjetasTransacciones.jsx'
import TablaTransacciones from './TablaTransacciones.jsx'

export default function ListaTransaccionesAdaptable({ items, categoriaCartera, puedeEditar, onEditar,onEliminar,
}) {
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))

  if (esMovil) {
    return (
      <TarjetasTransacciones
        items={items}
        puedeEditar={puedeEditar}
        onEditar={onEditar}
        onEliminar={onEliminar}
      />
    )
  }

  return (
    <TablaTransacciones
      items={items}
      categoriaCartera={categoriaCartera}
      puedeEditar={puedeEditar}
      onEditar={onEditar}
      onEliminar={onEliminar}
    />
  )
}
