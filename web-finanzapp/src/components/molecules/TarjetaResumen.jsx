import PropTypes from 'prop-types'
import { Box, Typography } from '@mui/material'
import Tarjeta from '../ui/Tarjeta.jsx'
import { formatearMonto } from '../../utils/formato.js'

function TarjetaResumen({etiqueta, monto, Icono, fondo, colorIcono = 'var(--color-primario)'}){
    return(
        <Tarjeta
        sx={{
            p: 2.5,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
        }}
        >
            <Box sx={{display: 'flex', flexDirection: 'column', gap: 0.75}}>

                <Typography
                variant='body2'
                sx={{ color: 'var(--color-texto-terciario)'}}
                >
                    {etiqueta}
                </Typography>
                <Typography variant='h2'>
                    {formatearMonto(monto)}
                </Typography>
            </Box>

            <Box 
            sx={{
                width: 44,
                height: 44, 
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: fondo, 
                color: colorIcono,
                flexShrink: 0,
            }}
            >
                {Icono && <Icono sx={{fontSize: 20}} />}
            </Box>
        </Tarjeta>
    )
}

TarjetaResumen.propTypes = {
    etiqueta: PropTypes.string.isRequired,
    monto: PropTypes.number.isRequired,
    Icono: PropTypes.elementType,
    fondo: PropTypes.string,
    colorIcono: PropTypes.string,
}

export default TarjetaResumen