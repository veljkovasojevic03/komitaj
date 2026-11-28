import '@fontsource-variable/overpass'
import '@fontsource-variable/overpass-mono'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import { applyLanguage, applyTheme } from './ui/settings'
import './ui/theme.css'
import './ui/app.css'
import './ui/screens.css'

applyLanguage()
applyTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
