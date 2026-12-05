import { useEffect, useState } from 'react'
import { generarInvitacion, obtenerInvitacion } from '../services/invitacionesApi.js'

export default function useInvitacionCartera(id, esPropietario) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [generando, setGenerando] = useState(false)

  useEffect(() => {
    if (!esPropietario) return undefined

    let vigente = true
    const cargar = async () => {
      setCargando(true)
      setError('')
      try {
        const respuesta = await obtenerInvitacion(id)
        if (vigente) setDatos(respuesta)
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
  }, [id, esPropietario])

  const generar = async () => {
    setGenerando(true)
    setError('')
    try {
      await generarInvitacion(id)
      setDatos(await obtenerInvitacion(id))
    } catch (err) {
      setError(err.message)
    } finally {
      setGenerando(false)
    }
  }

  return { datos, cargando, error, generando, generar }
}
