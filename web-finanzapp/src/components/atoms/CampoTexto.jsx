import { TextField } from '@mui/material'

export default function CampoTexto({ sx, ...props }) {
  return (
    <TextField
      fullWidth
      size="medium"
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 'var(--radio-md)' }, ...sx }}
      {...props}
    />
  )
}