import { Box, Chip, Stack, Typography } from '@mui/material'
import { COMPARATIVA, contenedor } from '../constantes/constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import ListaBeneficios from './ListaBeneficios.jsx'
import MockNavegador from './MockNavegador.jsx'
import MockTelefono from './MockTelefono.jsx'
import Revelar from '../../../components/ui/Revelar.jsx'
import TarjetaLanding from './TarjetaLanding.jsx'

export default function SeccionProducto() {
  return (
    <Box
      component="section"
      id="producto"
      sx={{
        ...contenedor,
        py: { xs: 3, md: 6 },
        borderTop: '1px solid var(--color-borde)',
      }}
    >
      <EncabezadoSeccion
        etiqueta="Producto"
        titulo="Web y móvil, cada una para lo suyo"
        texto="Administra desde la computadora y registra gastos desde el celular."
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2.5,
          mt: 4,
        }}
      >
        {COMPARATIVA.map((columna, indice) => (
          <Revelar key={columna.titulo} delay={indice * 120} sx={{ height: '100%' }}>
            <TarjetaLanding>
              <Stack
                direction="row"
                sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: '1.15rem' }}>
                  {columna.titulo}
                </Typography>
                <Chip
                  label={columna.etiqueta}
                  size="small"
                  sx={{
                    backgroundColor: 'var(--color-superficie-suave)',
                    color: 'var(--color-texto-secundario)',
                    fontWeight: 600,
                  }}
                />
              </Stack>
              <ListaBeneficios items={columna.items} />
              {indice === 0 ? <MockNavegador /> : <MockTelefono />}
            </TarjetaLanding>
          </Revelar>
        ))}
      </Box>
    </Box>
  )
}
