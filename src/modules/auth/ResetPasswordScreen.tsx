import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../auth/auth.context'
import { AuthShell } from './AuthShell'
import { PasswordField } from './PasswordField'
import { useFormAction } from './useFormAction'

export default function ResetPasswordScreen() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const { error, isSubmitting, submit } = useFormAction(async () => {
    if (password !== passwordConfirmation) throw new Error('Las contraseñas no coinciden.')

    await auth.completePasswordRecovery(password)
    navigate('/profile', { replace: true })
  })

  if (auth.status === 'loading') {
    return (
      <AuthShell
        eyebrow="Cuenta Tonner"
        title="Validando enlace"
        description="Estamos revisando el enlace de recuperación antes de permitir el cambio."
        showHeaderLogo={false}
      >
        <p className="auth-card auth-muted-message">Un momento...</p>
      </AuthShell>
    )
  }

  if (!auth.isPasswordRecovery) {
    return (
      <AuthShell
        eyebrow="Cuenta Tonner"
        title="Enlace requerido"
        description="Para cambiar la contraseña necesitas abrir el enlace de recuperación enviado a tu correo."
        showHeaderLogo={false}
      >
        <footer className="auth-footer">
          <Link to="/forgot-password">Solicitar enlace</Link>
          <Link to="/login">Volver al inicio de sesión</Link>
        </footer>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Cuenta Tonner"
      title="Nueva contraseña"
      description="Crea una contraseña nueva para volver a entrar a tu cuenta."
      showHeaderLogo={false}
    >
      <form className="auth-card" onSubmit={submit}>
        <PasswordField
          label="Contraseña nueva"
          autoComplete="new-password"
          minLength={6}
          value={password}
          onChange={setPassword}
          required
        />
        <PasswordField
          label="Confirmar contraseña"
          autoComplete="new-password"
          minLength={6}
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
        />
        {error ? <p className="auth-error">{error}</p> : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : 'Guardar contraseña'}
        </button>
      </form>

      <footer className="auth-footer">
        <Link to="/login">Volver al inicio de sesión</Link>
      </footer>
    </AuthShell>
  )
}
