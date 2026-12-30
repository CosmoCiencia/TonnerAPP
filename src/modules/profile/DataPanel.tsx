import { useState } from 'react'

import { useAuth } from '../../auth/auth.context'
import type { AuthUser } from '../../auth/auth.types'
import { loadContactData, saveContactData } from '../../services/deviceStorage'
import { useFormAction } from '../auth/useFormAction'
import { accountTypeLabels } from './accountTypes'

/** El nombre se guarda en la cuenta. El teléfono y la ciudad, por ahora, solo en este celular. */
export default function DataPanel({ user }: { user: AuthUser }) {
  const auth = useAuth()
  const [fullName, setFullName] = useState(user.fullName)
  const [contact, setContact] = useState(() => loadContactData(user.id))
  const [isSaved, setIsSaved] = useState(false)
  const { error, isSubmitting, submit } = useFormAction(async () => {
    setIsSaved(false)
    if (!fullName.trim()) throw new Error('Escribe tu nombre.')

    await auth.updateFullName(fullName.trim())
    saveContactData(user.id, contact)
    setIsSaved(true)
  })
  const feedback = error || (isSaved ? 'Datos actualizados.' : '')

  return (
    <form className="auth-profile-editor" onSubmit={submit}>
      <label>
        <span>Nombre</span>
        <input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
      </label>
      <label>
        <span>Correo</span>
        <input type="email" value={user.email} readOnly />
      </label>
      <label>
        <span>Tipo de cuenta</span>
        <input value={accountTypeLabels[user.accountType]} readOnly />
      </label>
      <label>
        <span>Teléfono</span>
        <input
          inputMode="tel"
          autoComplete="tel"
          value={contact.phone}
          onChange={(event) => setContact({ ...contact, phone: event.target.value })}
        />
      </label>
      <label>
        <span>Ciudad</span>
        <input
          autoComplete="address-level2"
          value={contact.city}
          onChange={(event) => setContact({ ...contact, city: event.target.value })}
        />
      </label>
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Guardando...' : 'Actualizar datos'}
      </button>
      {feedback ? (
        <p className="auth-profile-feedback" role="status">
          {feedback}
        </p>
      ) : null}
    </form>
  )
}
