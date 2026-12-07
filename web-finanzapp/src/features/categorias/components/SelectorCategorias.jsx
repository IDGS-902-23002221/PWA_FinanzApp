import PropTypes from 'prop-types'
import { Alert, Autocomplete, TextField } from '@mui/material'
import useSelectorCategorias from '../hooks/useSelectorCategorias.js'

function SelectorCategorias({ idCartera, tipo, value, onChange, required = false }) {
  const { opciones, cargando, creando, error, filtrarCategorias, crearAlVuelo } =
    useSelectorCategorias(idCartera, tipo)
  const seleccionada = opciones.find(
    (opcion) => String(opcion.idCategoria) === String(value),
  ) ?? null

  const cambiar = async (_evento, opcion) => {
    if (!opcion) {
      onChange(null)
      return
    }
    if (opcion.nueva) {
      const id = await crearAlVuelo(opcion.nombre)
      if (id) onChange(id)
      return
    }
    onChange(opcion.idCategoria)
  }

  return (
    <>
      <Autocomplete
        size="small"
        options={opciones}
        value={seleccionada}
        onChange={cambiar}
        loading={cargando || creando}
        filterOptions={filtrarCategorias}
        getOptionLabel={(opcion) => opcion.nombre}
        isOptionEqualToValue={(opcion, valor) =>
          String(opcion.idCategoria) === String(valor.idCategoria)
        }
        noOptionsText="Escribe para crear una categoría"
        renderOption={(props, opcion) => {
          const { key, ...otros } = props
          return (
            <li key={key} {...otros}>
              {opcion.nueva ? `Crear "${opcion.nombre}"` : opcion.nombre}
            </li>
          )
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            required={required}
            label="Categoría"
            placeholder="Buscar o escribir una nueva"
          />
        )}
      />
      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}
    </>
  )
}

SelectorCategorias.propTypes = {
  idCartera: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  tipo: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChange: PropTypes.func.isRequired,
  required: PropTypes.bool,
}

export default SelectorCategorias
