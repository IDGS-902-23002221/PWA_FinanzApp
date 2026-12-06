import Tarjeta from '../../../components/ui/Tarjeta.jsx'
import PanelAsistente from '../components/PanelAsistente.jsx'

export default function Asistente() {
  return (
    <Tarjeta
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100dvh - 96px)',
        minHeight: 480,
        overflow: 'hidden',
      }}
    >
      <PanelAsistente sx={{ height: '100%' }} />
    </Tarjeta>
  )
}
