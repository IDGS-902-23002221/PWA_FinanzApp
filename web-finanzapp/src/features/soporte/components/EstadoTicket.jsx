import { Box, Chip } from '@mui/material'

// estados del backend y como se muestran
const ESTADOS = {
  ABIERTO: { texto: 'Pendiente', clave: 'pendiente' },
  EN_PROCESO: { texto: 'En proceso', clave: 'proceso' },
  ESPERA: { texto: 'En espera', clave: 'espera' },
  RESUELTO: { texto: 'Resuelto', clave: 'resuelto' },
  CERRADO: { texto: 'Cerrado', clave: 'cerrado' },
}

export default function EstadoTicket({estado}){
    // si el estado no esta en el mapa,se muestra el valor tal cual.
    const configuracion = ESTADOS[estado] ?? { texto: estado, clave: '' }


    let fondo = 'var(--color-superficie-suave)'
    let color = 'var(--color-texto-secundario)'

    // Solo cambiamos los colores si el estado tiene una clave conocida.
    if (configuracion.clave) {
        fondo = `var(--color-${configuracion.clave}-fondo)`
        color = `var(--color-${configuracion.clave})`
    }

    return(
        <Chip
        size="small"
        label={
            <Box
            component="span"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
            >
                {configuracion.clave && (
                    <Box
                    component="span"
                    sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: 'currentColor',
                        flexShrink: 0,
                    }}
                    />
                )}
                {configuracion.texto}
            </Box>
        }
        sx={{
            fontWeight: 700,
            backgroundColor: fondo,
            color,
            '& .MuiChip-label': { px: 1.25 },
        }}
     />
    )
}
