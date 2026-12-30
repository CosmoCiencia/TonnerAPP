import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import './styles/index.css'
import AppShell from './app/AppShell'
import { AuthProvider } from './auth/AuthProvider'
import { FavoritesProvider } from './favorites/FavoritesProvider'
import { startTheme } from './services/settings'

startTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <AppShell />
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
