import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './shared/uusiIlme/fontti.css'
import './shared/uusiIlme/osat.css'
import './ylaosa.css'
import './uusiIlmeNature.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
