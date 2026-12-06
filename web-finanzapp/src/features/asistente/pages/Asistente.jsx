import { Paper } from '@mui/material'
import PanelAsistente from '../components/PanelAsistente.jsx'

export default function Asistente() {
  return (
    <Paper
      elevation={0}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100dvh - 180px)',
        overflow: 'hidden',
      }}
    >
      <PanelAsistente sx={{ height: '100%' }} />
    </Paper>
  )
}
