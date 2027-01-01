import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './shared/uusiIlme/fontti.css'
import './shared/uusiIlme/osat.css'
import './ylaosa.css'
import './uusiIlmeNature.css'
import App from './App'
import { pidaYksikotKoossa } from './shared/yksikotKoossa'

// "2 h 44 min", "klo 17–18.30" ja "36 päivää" pysyvät yhdellä rivillä joka sivulla ja kielellä.
pidaYksikotKoossa()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
