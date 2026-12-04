import { Box } from '@mui/material'
import { contenedor } from '../constantes/constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import ListaBeneficios from './ListaBeneficios.jsx'
import Revelar from '../../../components/ui/Revelar.jsx'
import FormularioComentarios from './FormularioComentarios.jsx'

export default function SeccionContacto() {
  return (
    <Box
      component="section"
      id="contacto"
      sx={{
        ...contenedor,
        py: { xs: 6, md: 9 },
        borderTop: '1px solid var(--color-borde)',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' },
          gap: { xs: 4, md: 6 },
          alignItems: 'start',
        }}
      >
        <Revelar>
          <EncabezadoSeccion
            etiqueta="Contacto"
            titulo="¿Tienes una idea o una duda?"
            texto="Escríbenos. Leemos todos los comentarios para mejorar FinanzApp."
          />
          <ListaBeneficios
            items={[
              'No necesitas crear una cuenta',
              'Tu correo solo se usa para responderte',
              'Nos ayuda a priorizar nuevas funciones',
            ]}
          />
        </Revelar>
        <Revelar delay={120}>
          <FormularioComentarios />
        </Revelar>
      </Box>
    </Box>
  )
}
