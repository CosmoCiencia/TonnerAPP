import { useState } from 'react'
import { UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import ScreenLoader from '../../app/ScreenLoader'
import { useAuth } from '../../auth/auth.context'
import type { AuthUser } from '../../auth/auth.types'
import { AuthShell } from '../auth/AuthShell'
import { accountTypeLabels } from './accountTypes'
import DataPanel from './DataPanel'
import DeleteAccountPanel from './DeleteAccountPanel'
import LegalTerms from './LegalTerms'
import PreferencesPanel from './PreferencesPanel'

const menu = [
  { panel: 'data', label: 'Mis datos' },
  { panel: 'preferences', label: 'Preferencias' },
  { panel: 'terms', label: 'Términos y condiciones' },
  { panel: 'support', label: 'Atención al cliente' },
  { panel: 'delete', label: 'Eliminar cuenta' },
] as const
type ProfilePanel = (typeof menu)[number]['panel']

function SupportPanel() {
  return (
    <div className="auth-profile-panel-card auth-profile-support">
      <a href="mailto:tonnerapp@pinturastonner.com">Enviar correo</a>
      <a href="https://wa.me/573224164646">WhatsApp</a>
    </div>
  )
}

function GuestProfile() {
  const [searchParams] = useSearchParams()

  // Las preferencias son del celular: también las puede cambiar quien no tiene cuenta.
  if (searchParams.get('seccion') === 'preferences') {
    return (
      <main className="auth-screen auth-screen--profile">
        <section className="auth-profile-device">
          <div className="auth-profile-body">
            <section className="auth-profile-panel" aria-label="Preferencias">
              <h1>Preferencias</h1>
              <PreferencesPanel />
            </section>
          </div>
        </section>
      </main>
    )
  }

  return (
    <AuthShell
      eyebrow="Perfil"
      title="Modo invitado"
      description="Puedes ver el portafolio, los puntos de venta, la calculadora y Tonner Paint sin cuenta. Inicia sesión para guardar favoritos y usar funciones personalizadas."
      showHeaderLogo={false}
    >
      <section className="auth-card auth-status-card auth-status-card--guest-login">
        <Link to="/login" state={{ from: { pathname: '/profile' } }}>
          Iniciar sesión
        </Link>
        <Link to="/register" state={{ from: { pathname: '/profile' } }}>
          Crear cuenta
        </Link>
      </section>
      <footer className="auth-footer">
        <Link to="/profile?seccion=preferences">Preferencias</Link>
      </footer>
    </AuthShell>
  )
}

function UserProfile({ user }: { user: AuthUser }) {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [logoutError, setLogoutError] = useState('')
  // La sección abierta vive en la dirección: el botón atrás regresa al perfil.
  const openItem = menu.find((item) => item.panel === searchParams.get('seccion'))

  const openPanel = (panel: ProfilePanel) => {
    window.scrollTo(0, 0)
    navigate({ search: `?seccion=${panel}` })
  }
  const closePanel = () => {
    window.scrollTo(0, 0)
    if (location.key === 'default') navigate(location.pathname, { replace: true })
    else navigate(-1)
  }
  const handleLogout = () => {
    setLogoutError('')
    auth.logout().catch((error: Error) => setLogoutError(error.message))
  }

  const renderPanel = (panel: ProfilePanel) => {
    if (panel === 'data') return <DataPanel user={user} />
    if (panel === 'preferences') return <PreferencesPanel />
    if (panel === 'support') return <SupportPanel />
    if (panel === 'delete') return <DeleteAccountPanel onCancel={closePanel} />

    return (
      <div className="auth-profile-panel-card auth-terms-card">
        <LegalTerms />
      </div>
    )
  }

  return (
    <main className="auth-screen auth-screen--profile">
      <section className="auth-profile-device">
        <div className="auth-profile-body">
          {openItem ? (
            <section className="auth-profile-panel" aria-label={openItem.label}>
              <h1>{openItem.label}</h1>
              {renderPanel(openItem.panel)}
            </section>
          ) : (
            <>
              <section className="auth-profile-hero-card">
                <div className="auth-profile-hero-card__avatar">
                  <UserRound aria-hidden="true" />
                </div>
                <div className="auth-profile-hero-card__identity">
                  <strong>{user.fullName}</strong>
                  <span className="auth-profile-hero-card__type">{accountTypeLabels[user.accountType]}</span>
                </div>
              </section>

              <h1 className="auth-profile-heading">Configuración</h1>

              <nav className="auth-profile-menu" aria-label="Configuración de perfil">
                {menu.map((item) => (
                  <button
                    key={item.panel}
                    type="button"
                    className={item.panel === 'delete' ? 'auth-profile-menu__delete' : undefined}
                    onClick={() => openPanel(item.panel)}
                  >
                    {item.label}
                  </button>
                ))}
                <button type="button" onClick={handleLogout}>
                  Cerrar sesión
                </button>
              </nav>
              {logoutError ? (
                <p className="auth-error" role="alert">
                  {logoutError}
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default function ProfileScreen() {
  const { status, user } = useAuth()

  if (status === 'loading') return <ScreenLoader />
  return user ? <UserProfile key={user.id} user={user} /> : <GuestProfile />
}
