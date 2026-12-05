import { useContext } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControlLabel,
  Switch,
  Typography,
} from '@mui/material'
import { ThemeContext } from '../../../context/ThemeContext.js'
import { ROLES } from '../../../utils/constants.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { usePreferencias } from '../hooks/usePreferencias.js'
import Tarjeta from './Tarjeta.jsx'

const AVISOS = [
  { campo: 'notificacionesMovimientos', etiqueta: 'Movimientos en cartera' },
  { campo: 'notificacionesSistema', etiqueta: 'Recordatorios del sistema' },
  { campo: 'notificacionesPagos', etiqueta: 'Recordatorios de pagos recurrentes' },
]

const sxEtiqueta = {
  '& .MuiFormControlLabel-label': {
    fontSize: '0.875rem',
    color: 'var(--color-texto)',
  },
}

function Preferencias() {
  const { tema } = useContext(ThemeContext)
  const { usuario } = useAuth()
  const {
    preferencias,
    cargando,
    guardando,
    error,
    guardarCambios,
    recargar,
  } = usePreferencias()
  const esCliente = usuario?.rol === ROLES.CLIENTE

  function cambiarTema(evento) {
    guardarCambios({ tema: evento.target.checked ? 'OSCURO' : 'CLARO' })
  }

  function cambiarAviso(campo) {
    return (evento) => guardarCambios({ [campo]: evento.target.checked })
  }

  return (
    <Tarjeta
      titulo="Preferencias"
      subtitulo={esCliente ? 'Tema y avisos' : 'Tema de la cuenta'}
    >
      <FormControlLabel
        sx={sxEtiqueta}
        control={
          <Switch
            checked={tema === 'oscuro'}
            onChange={cambiarTema}
            disabled={cargando || guardando}
          />
        }
        label="Modo oscuro"
      />

      {esCliente && (
        <>
          <Divider sx={{ my: 1.5, borderColor: 'var(--color-borde)' }} />
          <Typography sx={{ fontSize: '0.875rem', fontWeight: 700 }}>
            Avisos
          </Typography>

          {cargando ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={24} aria-label="Cargando avisos" />
            </Box>
          ) : preferencias ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {AVISOS.map(({ campo, etiqueta }) => (
                <FormControlLabel
                  key={campo}
                  sx={sxEtiqueta}
                  control={
                    <Switch
                      checked={preferencias[campo]}
                      onChange={cambiarAviso(campo)}
                      disabled={guardando}
                    />
                  }
                  label={etiqueta}
                />
              ))}
            </Box>
          ) : (
            <Typography
              sx={{
                mt: 1,
                fontSize: '0.875rem',
                color: 'var(--color-texto-secundario)',
              }}
            >
              No se pudieron cargar los avisos.
            </Typography>
          )}
        </>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{ mt: 1.5 }}
          action={
            <Button color="inherit" size="small" onClick={recargar}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      )}
    </Tarjeta>
  )
}

export default Preferencias
