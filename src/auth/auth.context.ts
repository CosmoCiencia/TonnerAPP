import { createContext, useContext } from 'react'

import type { AuthState, AuthUser, LoginInput, RegisterInput } from './auth.types'

export type AuthContextValue = AuthState & {
  login: (input: LoginInput) => Promise<AuthUser>
  registerCustomer: (input: RegisterInput) => Promise<AuthUser>
  openRecoveryLink: (url: string) => Promise<void>
  completePasswordRecovery: (password: string) => Promise<void>
  updateFullName: (fullName: string) => Promise<void>
  deleteAccount: () => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)

  if (!auth) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }

  return auth
}
