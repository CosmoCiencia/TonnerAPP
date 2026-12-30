import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../../auth/auth.context'
import { AuthShell } from './AuthShell'
import { PasswordField } from './PasswordField'
import { getRedirectPath } from './redirectPath'
import { useFormAction } from './useFormAction'

export default function LoginScreen() {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { error, isSubmitting, submit } = useFormAction(async () => {
    await auth.login({ email, password })
    navigate(getRedirectPath(location.state), { replace: true })
  })

  return (
    <AuthShell
      eyebrow="Acceso Tonner"
      title="Iniciar sesión"
      description="Inicia sesión para guardar favoritos y usar funciones personalizadas."
      showHeaderLogo={false}
    >
      <form className="auth-card" onSubmit={submit}>
        <label>
          <span>Correo</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <PasswordField
          label="Contraseña"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          required
        />
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <footer className="auth-footer">
        <Link to="/forgot-password" state={location.state}>
          Olvidé mi contraseña
        </Link>
        <Link to="/register" state={location.state}>
          Crear cuenta
        </Link>
        <Link to="/">Seguir como invitado</Link>
      </footer>
    </AuthShell>
  )
}
