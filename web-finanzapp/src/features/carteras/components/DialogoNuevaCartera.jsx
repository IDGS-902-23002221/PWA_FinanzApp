import PropTypes from 'prop-types'
import { sxBotonCompacto } from '../../../styles/estilosBotones.js'
import {Alert, Box,Button,MenuItem,Stack,TextField,Typography,useMediaQuery, useTheme,} from '@mui/material'
import useFormularioCartera from '../hooks/useFormularioCartera.js'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'
import { CATEGORIAS_CARTERA } from '../validaciones/validacion.js'

DialogoNuevaCartera.propTypes = {
  cartera: PropTypes.object,
  onCerrar: PropTypes.func.isRequired,
  onGuardada: PropTypes.func.isRequired,
}

function DialogoNuevaCartera({ cartera, onCerrar, onGuardada }) {
  const tema = useTheme()
  const pantallaChica = useMediaQuery(tema.breakpoints.down('sm'))
  const {
    esEdicion,
    formulario,
    errores,
    errorEnvio,
    enviando,
    conPeriodo,
    actualizar,
    actualizarPresupuesto,
    cambiarCategoria,
    enviar,
  } = useFormularioCartera(cartera, onGuardada)

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo={esEdicion ? 'Editar cartera' : 'Nueva cartera'}
      tituloSx={{ fontWeight: 700 }}
      maxWidth="md"
      fullScreen={pantallaChica}
      dividers
      onSubmit={enviar}
      acciones={
        <>
          <Button onClick={onCerrar} sx={sxBotonCompacto}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={enviando} sx={sxBotonCompacto}>
            {enviando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Crear cartera'}
          </Button>
        </>
      }
    >
      <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)', mb: 2 }}>
        {esEdicion
          ? 'Actualiza los datos de la cartera. Los cambios aplican a todos sus miembros.'
          : 'Dale un nombre y elige el tipo de cartera; podrás agregar miembros después.'}
      </Typography>

      <Stack spacing={2}>
            <TextField
              size="small"
              required
              label="Nombre de la cartera"
              placeholder="Ej. Casa Borja"
              value={formulario.nombre}
              onChange={actualizar('nombre')}
              error={Boolean(errores.nombre)}
              helperText={errores.nombre}
              autoFocus
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />

            <TextField
              size="small"
              label="Descripción"
              placeholder="¿Para qué se usa esta cartera?"
              multiline
              minRows={2}
              value={formulario.descripcion}
              onChange={actualizar('descripcion')}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
              }}
            >
              <TextField
                size="small"
                select
                required
                label="Categoría"
                disabled={esEdicion}
                value={formulario.categoria}
                onChange={cambiarCategoria}
                error={Boolean(errores.categoria)}
                helperText={errores.categoria}
                slotProps={{
                  select: { displayEmpty: true },
                  inputLabel: { shrink: true },
                }}
              >
                <MenuItem value="" disabled>
                  Selecciona una categoría
                </MenuItem>
                {CATEGORIAS_CARTERA.map((categoria) => (
                  <MenuItem key={categoria} value={categoria}>
                    {categoria}
                  </MenuItem>
                ))}
              </TextField>

              {conPeriodo && (
                <TextField
                  size="small"
                  label="Presupuesto inicial"
                  type="text"
                  inputMode="decimal"
                  value={formulario.presupuesto}
                  onChange={actualizarPresupuesto}
                  error={Boolean(errores.presupuesto)}
                  helperText={errores.presupuesto}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              )}

              {conPeriodo && (
                <>
                  <TextField
                    size="small"
                    label="Fecha de inicio"
                    type="date"
                    value={formulario.fechaInicio}
                    onChange={actualizar('fechaInicio')}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                  <TextField
                    size="small"
                    label="Fecha de fin"
                    type="date"
                    value={formulario.fechaFin}
                    onChange={actualizar('fechaFin')}
                    error={Boolean(errores.fechaFin)}
                    helperText={errores.fechaFin}
                    slotProps={{
                      inputLabel: { shrink: true },
                      htmlInput: { min: formulario.fechaInicio || undefined },
                    }}
                  />
                </>
              )}
            </Box>

            {esEdicion && (
              <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}>
                El tipo no se puede modificar una vez creada la cartera.
              </Typography>
            )}

            {formulario.categoria === 'Hogar' && (
              <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}>
                Las carteras de Hogar no manejan presupuesto ni fechas de vigencia.
              </Typography>
            )}

            {errorEnvio && (
              <Alert severity="error" sx={{ mt: 1 }}>
                {errorEnvio}
              </Alert>
            )}
      </Stack>
    </DialogoBase>
  )
}

export default DialogoNuevaCartera
