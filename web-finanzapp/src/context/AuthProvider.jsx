import { useMemo, useState } from 'react'
import { AuthContext } from './AuthContext.jsx'

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)

  const valor = useMemo(
    () => ({
      usuario,
      iniciarSesion: (sesion) => setUsuario(sesion.usuario),
      cerrarSesion: () => setUsuario(null),
    }),
    [usuario],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
