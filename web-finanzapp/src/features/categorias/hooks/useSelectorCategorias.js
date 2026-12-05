import { useEffect, useState } from 'react'
import { crearCategoria, listarCategorias } from '../services/categoriasApi.js'

function opcionNueva(nombre) {
  return { idCategoria: `nueva:${nombre}`, nombre, nueva: true }
}

function filtrarCategorias(opciones, { inputValue }) {
  const texto = inputValue.trim()
  const textoMinusculas = texto.toLowerCase()

  const filtradas = opciones.filter((opcion) =>
    opcion.nombre.toLowerCase().includes(textoMinusculas),
  )
  const yaExiste = opciones.some(
    (opcion) => opcion.nombre.toLowerCase() === textoMinusculas,
  )

  if (texto && !yaExiste) {
    filtradas.push(opcionNueva(texto))
  }

  return filtradas
}

export default function useSelectorCategorias(idCartera, tipo) {
  const [opciones, setOpciones] = useState([])
  const [cargando, setCargando] = useState(false)
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)
      setError('')
      try {
        const categorias = await listarCategorias(idCartera, tipo)
        if (vigente) setOpciones(categorias)
      } catch (err) {
        if (vigente) setError(err.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [idCartera, tipo])

  const crearAlVuelo = async (nombre) => {
    setCreando(true)
    setError('')
    try {
      const nueva = await crearCategoria(idCartera, { nombre, tipo })
      setOpciones((actuales) => {
        const yaExiste = actuales.some(
          (opcion) => opcion.idCategoria === nueva.idCategoria,
        )

        if (yaExiste) return actuales

        return actuales.concat(nueva)
      })
      const categorias = await listarCategorias(idCartera, tipo)
      setOpciones(categorias)
      return nueva.idCategoria
    } catch (err) {
      setError(err.message)
      return null
    } finally {
      setCreando(false)
    }
  }

  return { opciones, cargando, creando, error, filtrarCategorias, crearAlVuelo }
}
