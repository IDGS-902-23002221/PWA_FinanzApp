import { Box, Stack } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import { PETROLEO } from '../constantes/constantes.js'

export default function MockNavegador() {
  const barras = [38, 62, 48, 80, 56, 92]

  return (
    <Tarjeta
      sx={{
        mt: 3,
        borderRadius: 'var(--radio-md)',
        overflow: 'hidden',
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          px: 1.5,
          py: 1,
          borderBottom: '1px solid var(--color-borde)',
          backgroundColor: 'var(--color-superficie-suave)',
        }}
      >
        {[1, 2, 3].map((punto) => (
          <Box
            key={punto}
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: 'var(--color-borde-fuerte)',
            }}
          />
        ))}
      </Stack>
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', height: 88 }}>
          {barras.map((altura, indice) => (
            <Box
              key={indice}
              sx={{
                flex: 1,
                height: `${altura}%`,
                borderRadius: '4px 4px 0 0',
                backgroundColor:
                  indice % 2 === 0 ? PETROLEO : 'var(--color-secundario)',
              }}
            />
          ))}
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
          <Box
            sx={{
              flex: 1,
              height: 8,
              borderRadius: 'var(--radio-pill)',
              backgroundColor: 'var(--color-superficie-suave)',
            }}
          />
          <Box
            sx={{
              width: 40,
              height: 8,
              borderRadius: 'var(--radio-pill)',
              backgroundColor: 'var(--color-seleccion)',
            }}
          />
        </Stack>
      </Box>
    </Tarjeta>
  )
}
