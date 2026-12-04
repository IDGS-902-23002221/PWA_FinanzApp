import { useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { crearTemaClaro } from '../../../styles/temaMui.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constants.js'

export function useLanding() {
  const { usuario } = useAuth()
  const { hash } = useLocation()
  const temaClaro = useMemo(() => crearTemaClaro(), [])

  useEffect(() => {
    const id = hash.slice(1)
    if (id) {
      document.getElementById(id)?.scrollIntoView({
        behavior: 'auto',
        block: 'start',
      })
    }
  }, [hash])

  return {
    usuario,
    temaClaro,
    rutaPanel: usuario ? PANEL_POR_ROL[usuario.rol] ?? '/' : null,
  }
}