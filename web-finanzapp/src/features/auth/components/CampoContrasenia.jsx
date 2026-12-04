import { useState } from 'react'
import { IconButton, InputAdornment } from '@mui/material'
import CampoTexto from '../../../components/atoms/CampoTexto.jsx'
import { IconoVisibilidad, IconoVisibilidadOculto } from './IconosAuth.jsx'

export default function CampoContrasenia(props) {
  const [visible, setVisible] = useState(false)

  return (
    <CampoTexto
      {...props}
      type={visible ? 'text' : 'password'}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setVisible((actual) => !actual)}
                edge="end"
                aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {visible ? <IconoVisibilidadOculto /> : <IconoVisibilidad />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}
