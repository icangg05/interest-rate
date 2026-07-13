import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Font di-bundle lokal (bukan dari Google Fonts) agar aplikasi berfungsi penuh saat offline
import '@fontsource/space-grotesk/300.css'
import '@fontsource/space-grotesk/400.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
