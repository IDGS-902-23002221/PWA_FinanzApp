import { sxBotonCompacto } from '../../../styles/estilosBotones.js'
import { useState } from 'react'
import { Alert, Box, Button, MenuItem, Stack, TextField, useMediaQuery, useTheme } from '@mui/material'
import SelectorCategorias from '../../categorias/components/SelectorCategorias.jsx'
import { crearPago, editarPago } from '../services/pagosApi.js'
import { hoyISO } from '../../../utils/fechas.js'
import DialogoBase from '../../../components/organisms/DialogoBase.jsx'

const FRECUENCIAS = [
  { valor: 'DIARIO', texto: 'Diario' },
  { valor: 'SEMANAL', texto: 'Semanal' },
  { valor: 'QUINCENAL', texto: 'Quincenal' },
  { valor: 'MENSUAL', texto: 'Mensual' },
  { valor: 'ANUAL', texto: 'Anual' },
]

function validar({ nombre, monto, frecuencia, fechaCorte }) {
  const errores = {}

  if (!nombre.trim()) {
    errores.nombre = 'Escribe el concepto del pago.'
  } else if (nombre.trim().length > 120) {
    errores.nombre = 'El concepto admite máximo 120 caracteres.'
  }

  if (monto === '' || Number.isNaN(Number(monto)) || Number(monto) <= 0) {
    errores.monto = 'Escribe un monto mayor a 0.'
  }

  if (!frecuencia) errores.frecuencia = 'Elige una frecuencia.'
  if (!fechaCorte) errores.fechaCorte = 'Elige la fecha de corte.'

  return errores
}

function valoresIniciales(pago) {
  if (!pago) {
    return {
      nombre: '',
      categoriaId: null,
      monto: '',
      frecuencia: 'MENSUAL',
      fechaCorte: hoyISO(),
    }
  }

  return {
    nombre: pago.nombre ?? '',
    categoriaId: pago.categoriaId ?? null,
    monto: pago.monto != null ? String(pago.monto) : '',
    frecuencia: pago.frecuenciaValor ?? 'MENSUAL',
    fechaCorte: pago.fechaInicio ?? hoyISO(),
  }
}

function DialogoNuevoPago({ carteraId, pago, onCerrar, onGuardado }) {
  const tema = useTheme()
  const pantallaChica = useMediaQuery(tema.breakpoints.down('sm'))
  const esEdicion = Boolean(pago)
  const [formulario, setFormulario] = useState(() => valoresIniciales(pago))
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)

  const actualizar = (campo) => (evento) => {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorEnvio('')
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  const enviar = async (evento) => {
    evento.preventDefault()

    const nuevosErrores = validar(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setEnviando(true)
    setErrorEnvio('')

    try {
      if (esEdicion) {
        await editarPago(pago.id, formulario)
      } else {
        await crearPago({ carteraId, ...formulario })
      }
      onGuardado()
    } catch (err) {
      setErrorEnvio(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo={esEdicion ? 'Editar pago recurrente' : 'Nuevo pago recurrente'}
      tituloSx={{ fontWeight: 700 }}
      maxWidth="sm"
      fullScreen={pantallaChica}
      dividers
      onSubmit={enviar}
      acciones={
        <>
          <Button onClick={onCerrar} disabled={enviando} sx={sxBotonCompacto}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={enviando} sx={sxBotonCompacto}>
            {enviando
              ? 'Guardando…'
              : esEdicion
                ? 'Guardar cambios'
                : 'Guardar pago'}
          </Button>
        </>
      }
    >
      <Stack spacing={2}>
            <TextField
              size="small"
              required
              label="Concepto"
              placeholder="Ej. Renta"
              value={formulario.nombre}
              onChange={actualizar('nombre')}
              error={Boolean(errores.nombre)}
              helperText={errores.nombre}
              autoFocus
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2,
              }}
            >
              <Box>
                <SelectorCategorias
                  idCartera={carteraId}
                  tipo="GASTO"
                  value={formulario.categoriaId}
                  onChange={(categoriaId) =>
                    setFormulario((actual) => ({ ...actual, categoriaId }))
                  }
                />
              </Box>

              <TextField
                size="small"
                required
                label="Monto"
                placeholder="$0.00"
                type="number"
                value={formulario.monto}
                onChange={actualizar('monto')}
                error={Boolean(errores.monto)}
                helperText={errores.monto}
                slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
              />

              <TextField
                size="small"
                select
                required
                label="Frecuencia"
                value={formulario.frecuencia}
                onChange={actualizar('frecuencia')}
                error={Boolean(errores.frecuencia)}
                helperText={errores.frecuencia}
              >
                {FRECUENCIAS.map((frecuencia) => (
                  <MenuItem key={frecuencia.valor} value={frecuencia.valor}>
                    {frecuencia.texto}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                size="small"
                required
                label="Fecha de corte"
                type="date"
                value={formulario.fechaCorte}
                onChange={actualizar('fechaCorte')}
                error={Boolean(errores.fechaCorte)}
                helperText={errores.fechaCorte}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>

            {errorEnvio && <Alert severity="error">{errorEnvio}</Alert>}
      </Stack>
    </DialogoBase>
  )
}

export default DialogoNuevoPago
