import { Box, Stack, Typography } from '@mui/material'
import { IconoCheck } from '../../../components/ui/Iconos.jsx'

export default function ListaBeneficios({ items }) {
  return (
    <Stack component="ul" spacing={1.25} sx={{ mt: 2.5, pl: 0, listStyle: 'none' }}>
      {items.map((item) => (
        <Stack
          component="li"
          key={item}
          direction="row"
          spacing={1.25}
          sx={{ alignItems: 'flex-start' }}
        >
          <Box
            sx={{
              width: 20,
              height: 20,
              mt: '0.15rem',
              borderRadius: '50%',
              backgroundColor: 'var(--color-seleccion)',
              color: 'var(--color-seleccion-texto)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <IconoCheck sx={{ fontSize: 13 }} />
          </Box>
          <Typography sx={{ color: 'var(--color-texto-secundario)' }}>{item}</Typography>
        </Stack>
      ))}
    </Stack>
  )
}
