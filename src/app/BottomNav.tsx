import type { CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { tap } from '../services/device'
import { navItems } from './navigation'

export default function BottomNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const activeIndex = navItems.findIndex((item) => item.to === pathname)

  return (
    <nav className="hub-bottom-nav tonner-global-nav" aria-label="Navegación principal">
      <span
        className={`tonner-nav-marker ${activeIndex < 0 ? 'is-hidden' : ''}`}
        style={{ '--slot': Math.max(0, activeIndex) } as CSSProperties}
        aria-hidden="true"
      />
      {navItems.map((item, index) => (
        <button
          key={item.to}
          type="button"
          className={`hub-bottom-nav__item ${index === activeIndex ? 'is-active' : ''}`}
          aria-pressed={index === activeIndex}
          onClick={() => {
            if (index !== activeIndex) tap()
            navigate(item.to)
          }}
        >
          <span
            className="hub-bottom-nav__icon"
            style={{ '--icon': `url('${item.icon}')` } as CSSProperties}
            aria-hidden="true"
          />
          <span className="hub-bottom-nav__label">{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
