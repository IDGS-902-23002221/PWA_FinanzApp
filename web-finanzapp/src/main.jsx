import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import './styles/tema.css'
import App from './App.jsx'
import './styles/index.css'
import './styles/tema.css'

document.documentElement.dataset.tema = localStorage.getItem('tema') ?? 'claro'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
