import { useEffect, useMemo, useState, type ReactNode } from 'react'

import { clearLegacyData, clearUserData } from '../services/deviceStorage'
import { AuthContext, type AuthContextValue } from './auth.context'
import {
  deleteOwnAccount,
  onAuthStateChange,
  openRecoverySession,
  signIn,
  signOut,
  signUp,
  updatePassword,
} from './auth.service'
import type { AuthState, AuthUser } from './auth.types'
import { updateProfileFullName } from './profile.service'

const RECOVERY_KEY = 'tonnerapp-password-recovery'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthState['status']>('loading')
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(
    () => window.sessionStorage.getItem(RECOVERY_KEY) === 'true',
  )

  useEffect(() => {
    clearLegacyData()

    return onAuthStateChange((event, nextUser) => {
      if (event === 'PASSWORD_RECOVERY') setIsPasswordRecovery(true)
      setUser(nextUser)
      setStatus(nextUser ? 'authenticated' : 'guest')
    })
  }, [])

  useEffect(() => {
    if (isPasswordRecovery) window.sessionStorage.setItem(RECOVERY_KEY, 'true')
    else window.sessionStorage.removeItem(RECOVERY_KEY)
  }, [isPasswordRecovery])

  const value = useMemo<AuthContextValue>(() => {
    const enter = (nextUser: AuthUser) => {
      setIsPasswordRecovery(false)
      setUser(nextUser)
      setStatus('authenticated')
      return nextUser
    }
    const leave = () => {
      setIsPasswordRecovery(false)
      setUser(null)
      setStatus('guest')
    }

    return {
      status,
      user,
      isPasswordRecovery,
      login: async (input) => enter(await signIn(input)),
      registerCustomer: async (input) => enter(await signUp(input)),
      async openRecoveryLink(url) {
        if (await openRecoverySession(url)) setIsPasswordRecovery(true)
      },
      async completePasswordRecovery(password) {
        if (!isPasswordRecovery) {
          throw new Error('Abre el enlace de recuperación enviado a tu correo para cambiar la contraseña.')
        }

        await updatePassword(password)
        setIsPasswordRecovery(false)
      },
      async updateFullName(fullName) {
        if (!user) throw new Error('Inicia sesión para guardar tus datos.')

        await updateProfileFullName(user.id, fullName)
        setUser({ ...user, fullName })
      },
      async deleteAccount() {
        if (!user) throw new Error('Debes iniciar sesión para eliminar tu cuenta.')

        await deleteOwnAccount()
        clearUserData(user.id)
        leave()
      },
      async logout() {
        await signOut()
        leave()
      },
    }
  }, [isPasswordRecovery, status, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
