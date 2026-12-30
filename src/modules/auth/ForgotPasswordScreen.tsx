import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { sendPasswordRecoveryEmail } from '../../auth/auth.service'
import { AuthShell } from './AuthShell'
import { useFormAction } from './useFormAction'

export default function ForgotPasswordScreen() {
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [isSent, setIsSent] = useState(false)
  const { error, isSubmitting, submit } = useFormAction(async () => {
    setIsSent(false)
    await sendPasswordRecoveryEmail(email)
    setIsSent(true)
  })

  return (
    <AuthShell
      eyebrow="Cuenta Tonner"
      title="Recuperar contraseña"
      description="Escribe tu correo y te enviaremos un enlace seguro para crear una contraseña nueva."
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
        {error ? <p className="auth-error">{error}</p> : null}
        {isSent ? (
          <p className="auth-success">Si el correo está registrado, recibirás un enlace para cambiar tu contraseña.</p>
        ) : null}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando...' : 'Enviar enlace'}
        </button>
      </form>

      <footer className="auth-footer">
        <Link to="/login" state={location.state}>
          Volver al inicio de sesión
        </Link>
      </footer>
    </AuthShell>
  )
}
