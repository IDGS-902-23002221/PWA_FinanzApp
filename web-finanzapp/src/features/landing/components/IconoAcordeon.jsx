import { Box } from '@mui/material'
// Signo del acordeón: "+" cerrado y "−" abierto.
export default function IconoAcordeon() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'relative',
        width: 16,
        height: 16,
        color: 'var(--color-secundario-texto)',
        '&::before, &::after': {
          content: '""',
          position: 'absolute',
          backgroundColor: 'currentColor',
          borderRadius: 2,
          transition: 'transform 0.2s ease',
        },
        '&::before': { top: '7px', left: 0, width: 16, height: 2 },
        '&::after': { top: 0, left: '7px', width: 2, height: 16 },
        '.Mui-expanded &': {
          '&::after': { transform: 'scaleY(0)' },
        },
      }}
    />
  )
}
