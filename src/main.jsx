import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { applyTheme, getTheme } from './lib/theme.js'
import { router } from './router.jsx'
import './index.css'

// Before the first render, so a dark-mode user never sees a light flash.
applyTheme(getTheme())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
