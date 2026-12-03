import { RouterProvider } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider.jsx'
//Import para ThemeProvider aquí
import { router } from './routes/router.jsx'

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
