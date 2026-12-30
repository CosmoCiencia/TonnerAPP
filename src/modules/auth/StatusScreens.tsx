import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../auth/auth.context'
import { AuthShell } from './AuthShell'

export function PendingApprovalScreen() {
  const auth = useAuth()
  const navigate = useNavigate()

  return (
    <AuthShell
      eyebrow="Cuenta pendiente"
      title="Aprobación requerida"
      description="Este perfil necesita aprobación manual antes de acceder a herramientas privadas."
    >
      <section className="auth-card auth-status-card">
        <strong>{auth.user?.fullName ?? 'Usuario Tonner'}</strong>
        <span>{auth.user?.email}</span>
        <button type="button" onClick={() => void auth.logout().then(() => navigate('/', { replace: true }))}>
          Cerrar sesión
        </button>
      </section>
    </AuthShell>
  )
}

export function AccessDeniedScreen() {
  const auth = useAuth()

  return (
    <AuthShell
      eyebrow="Acceso restringido"
      title="Sin permisos"
      description="Tu cuenta no tiene acceso a esta sección."
    >
      <section className="auth-card auth-status-card">
        <strong>{auth.user?.fullName ?? 'Invitado'}</strong>
        {auth.user?.email ? <span>{auth.user.email}</span> : null}
        <Link to="/">Volver al inicio</Link>
      </section>
    </AuthShell>
  )
}
