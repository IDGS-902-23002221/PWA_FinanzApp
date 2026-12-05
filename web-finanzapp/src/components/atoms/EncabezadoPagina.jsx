import {Box, Typography} from '@mui/material'

export default function EncabezadoPagina({titulo, descripcion, sx}){
    return(
        <Box sx={{minWidth: 0, ...sx}}>

            <Typography variant='h1'>{titulo}</Typography>

            {descripcion && (
                <Typography sx={{
                    mt:0.75,
                    fontSize:'0.875rem',
                    color: 'var(--color-texto-secundario)',
                }}>
                    {descripcion}
                </Typography>
            )}
        </Box>
    )
}