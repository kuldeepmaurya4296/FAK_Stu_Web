import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import { AppRoutes } from './routes'
import Preloader from './components/Preloader'
import { brand } from './config/brand'
import './styles/brand-theme.css'

const colors = brand.colors
const rootStyle = document.documentElement.style
rootStyle.setProperty('--brand-red', colors.primary)
rootStyle.setProperty('--brand-red-rgb', colors.primaryRgb)
rootStyle.setProperty('--brand-red-light', colors.lightRed)
rootStyle.setProperty('--brand-red-deep', colors.secondary)
rootStyle.setProperty('--color-background', colors.white)
rootStyle.setProperty('--color-surface', colors.surface)
rootStyle.setProperty('--color-surface-raised', colors.surfaceRaised)
rootStyle.setProperty('--color-text', colors.ink)
rootStyle.setProperty('--color-muted', colors.muted)
rootStyle.setProperty('--color-border', colors.line)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Preloader />
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>,
)
