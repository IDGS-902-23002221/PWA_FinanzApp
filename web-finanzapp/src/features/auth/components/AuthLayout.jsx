import { Box, Paper, Stack, Typography } from '@mui/material'

export default function AuthLayout({ titulo, descripcion, children }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        backgroundColor: 'var(--color-fondo)',
      }}
    >
      <Paper sx={{ width: '100%', maxWidth: 440, p: { xs: 3, sm: 4 } }}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h1">{titulo}</Typography>
            {descripcion && (
              <Typography color="text.secondary">{descripcion}</Typography>
            )}
          </Box>
          {children}
        </Stack>
      </Paper>
    </Box>
  )
}