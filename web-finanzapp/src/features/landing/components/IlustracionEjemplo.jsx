import { Box } from '@mui/material'
import { BLANCO, PETROLEO } from '../constantes/constantes.js'

export default function IlustracionEjemplo({ tipo }) {
  const comun = {
    viewBox: '0 0 220 110',
    sx: { width: '100%', height: 104, display: 'block' },
  }

  if (tipo === 'hogar') {
    return (
      <Box
        component="svg"
        {...comun}
        role="img"
        aria-label="Ilustración de una cartera personal"
      >
        <circle cx="182" cy="26" r="16" fill="var(--color-acento)" />
        <path
          d="M40 82V56l44-28 44 28v26"
          fill="var(--color-superficie-suave)"
          stroke={PETROLEO}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <rect x="62" y="62" width="16" height="20" rx="2" fill="var(--color-seleccion)" />
        <rect x="90" y="58" width="18" height="24" rx="2" fill="var(--color-secundario)" />
        <path d="M28 84h124" stroke="var(--color-borde-fuerte)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="160" cy="74" r="12" fill={PETROLEO} />
        <path
          d="M154 74h12M160 68v12"
          stroke={BLANCO}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </Box>
    )
  }

  if (tipo === 'compartida') {
    return (
      <Box
        component="svg"
        {...comun}
        role="img"
        aria-label="Ilustración de una cartera compartida"
      >
        <circle cx="72" cy="48" r="17" fill="var(--color-superficie-suave)" />
        <path d="M52 88c0-13 9-21 20-21s20 8 20 21" fill="var(--color-superficie-suave)" />
        <circle cx="146" cy="48" r="17" fill="var(--color-seleccion)" />
        <path d="M126 88c0-13 9-21 20-21s20 8 20 21" fill="var(--color-seleccion)" />
        <circle cx="72" cy="44" r="8" fill={PETROLEO} />
        <circle cx="146" cy="44" r="8" fill="var(--color-secundario)" />
        <path
          d="M94 56h30"
          stroke="var(--color-acento)"
          strokeWidth="4"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
        <rect x="172" y="20" width="14" height="14" rx="3" fill={PETROLEO} />
        <rect x="190" y="20" width="9" height="9" rx="2" fill="var(--color-acento)" />
        <rect x="172" y="38" width="9" height="9" rx="2" fill="var(--color-acento)" />
      </Box>
    )
  }

  return (
    <Box
      component="svg"
      {...comun}
      role="img"
      aria-label="Ilustración de una cartera de viaje"
    >
      <circle cx="176" cy="28" r="15" fill="var(--color-acento)" />
      <path d="M16 86 58 42l28 28 16-14 50 30Z" fill="var(--color-superficie-suave)" />
      <path d="M58 42 86 70 68 86H24Z" fill={PETROLEO} opacity="0.9" />
      <path
        d="M16 94c12-7 24-7 36 0s24 7 36 0 24-7 36 0 24 7 36 0"
        fill="none"
        stroke="var(--color-secundario)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M110 30c14-9 28-9 42 2"
        fill="none"
        stroke={PETROLEO}
        strokeWidth="3"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />
      <path d="m150 26 9 6-11 3 2-9Z" fill="var(--color-secundario)" />
    </Box>
  )
}
