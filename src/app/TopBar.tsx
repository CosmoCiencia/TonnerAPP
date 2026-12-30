import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { hasSeenNews, markNewsSeen } from '../services/deviceStorage'

// Cambiar este nombre cuando cambien los avisos: vuelve a prender el puntico de la campana.
const NEWS_VERSION = 'fase-2'

export default function TopBar() {
  const location = useLocation()
  const navigate = useNavigate()
  // Los avisos quedan abiertos solo en la pantalla donde se abrieron.
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const [hasNews, setHasNews] = useState(() => !hasSeenNews(NEWS_VERSION))
  const isOpen = openedAt === location.key
  const toggleNotifications = () => {
    setOpenedAt(isOpen ? null : location.key)
    setHasNews(false)
    markNewsSeen(NEWS_VERSION)
  }

  const goBack = () => {
    setOpenedAt(null)

    // Vuelve a la pantalla anterior; si se entró directo, va al inicio.
    if (location.key !== 'default') navigate(-1)
    else if (location.search) navigate(location.pathname, { replace: true })
    else navigate('/', { replace: true })
  }

  return (
    <>
      {isOpen ? (
        <button
          type="button"
          className="hub-notifications-backdrop"
          aria-label="Cerrar notificaciones"
          onClick={toggleNotifications}
        />
      ) : null}
      <header className="hub-header tonner-global-topbar">
        {location.pathname === '/' ? null : (
          <button type="button" className="hub-header__back" aria-label="Regresar" onClick={goBack}>
            <img src="/icons/regresar.webp" alt="" />
          </button>
        )}
        <img src="/brand/logo.webp" alt="Pinturas Tonner" className="hub-header__logo" decoding="async" />
        <button
          type="button"
          className="hub-header__bell"
          aria-label={hasNews ? 'Notificaciones. Hay novedades' : 'Notificaciones'}
          aria-expanded={isOpen}
          onClick={toggleNotifications}
        >
          <img src="/icons/campana.webp" alt="" className="hub-header__bell-icon" />
          {hasNews ? <span className="hub-header__bell-dot" aria-hidden="true" /> : null}
        </button>
        <span key={location.pathname} className="tonner-topbar-stroke" aria-hidden="true" />
        {isOpen ? (
          <aside className="hub-notifications" aria-label="Notificaciones">
            <strong>Notificaciones</strong>
            <span>Puntos de venta: toca «Ver los más cercanos a mí» y te los ordena por distancia.</span>
            <span>Comparte un producto, tu cuenta de pintura o el antes y después de Tonner Paint.</span>
            <span>Calculadora: escribe el alto y el largo de tu pared y te dice cuánto vinilo necesitas.</span>
          </aside>
        ) : null}
      </header>
    </>
  )
}
