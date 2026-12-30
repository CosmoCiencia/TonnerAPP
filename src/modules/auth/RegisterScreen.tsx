import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useAuth } from '../../auth/auth.context'
import { AuthShell } from './AuthShell'
import { PasswordField } from './PasswordField'
import { getRedirectPath } from './redirectPath'
import { useFormAction } from './useFormAction'

export default function RegisterScreen() {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { error, isSubmitting, submit } = useFormAction(async () => {
    await auth.registerCustomer({ fullName, email, password })
    navigate(getRedirectPath(location.state), { replace: true })
  })

  const handleBack = () => {
    if (location.key === 'default') navigate('/login')
    else navigate(-1)
  }

  return (
    <AuthShell
      eyebrow="Registro cliente"
      title="Crear cuenta"
      description="Crea tu cuenta para guardar favoritos y usar funciones personalizadas."
    >
      <form className="auth-card" onSubmit={submit}>
        <label>
          <span>Nombre</span>
          <input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
        </label>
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
          autoComplete="new-password"
          minLength={6}
          value={password}
          onChange={setPassword}
          required
        />
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
      </form>

      <footer className="auth-footer">
        <Link to="/login" state={location.state}>
          Ya tengo cuenta
        </Link>
        <button type="button" onClick={handleBack}>
          Volver atrás
        </button>
      </footer>
    </AuthShell>
  )
}
