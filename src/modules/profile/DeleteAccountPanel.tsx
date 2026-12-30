import { useState } from 'react'

import { useAuth } from '../../auth/auth.context'
import { useFavorites } from '../../favorites/favorites.context'
import { useFormAction } from '../auth/useFormAction'

export default function DeleteAccountPanel({ onCancel }: { onCancel: () => void }) {
  const auth = useAuth()
  const { clearFavorites } = useFavorites()
  const [isConfirming, setIsConfirming] = useState(false)
  const { error, isSubmitting, submit } = useFormAction(async () => {
    await auth.deleteAccount()
    clearFavorites()
  })

  return (
    <div className="auth-profile-panel-card auth-delete-account">
      {isConfirming ? (
        <>
          <strong>¿Eliminar tu cuenta definitivamente?</strong>
          <p>Esta es la confirmación final. La eliminación comenzará inmediatamente.</p>
          <button
            type="button"
            className="auth-delete-account__confirm"
            disabled={isSubmitting}
            onClick={() => void submit()}
          >
            {isSubmitting ? 'Eliminando cuenta…' : 'Eliminar cuenta definitivamente'}
          </button>
          <button
            type="button"
            className="auth-delete-account__cancel"
            disabled={isSubmitting}
            onClick={() => setIsConfirming(false)}
          >
            Volver
          </button>
        </>
      ) : (
        <>
          <strong>Esta acción es permanente</strong>
          <p>Se eliminarán tu cuenta, perfil, favoritos y datos asociados. No podrás recuperar esta información.</p>
          <button type="button" className="auth-delete-account__continue" onClick={() => setIsConfirming(true)}>
            Continuar
          </button>
          <button type="button" className="auth-delete-account__cancel" onClick={onCancel}>
            Cancelar
          </button>
        </>
      )}
      {error ? (
        <p className="auth-delete-account__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
