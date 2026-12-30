export type UserRole = 'customer' | 'distributor' | 'internal' | 'admin'
export type AccountStatus = 'active' | 'pending' | 'blocked'
export type AccountType = 'public' | 'internal' | 'distributor'

export type AuthUser = {
  id: string
  email: string
  fullName: string
  accountType: AccountType
  role: UserRole
  status: AccountStatus
}

export type AuthState = {
  status: 'loading' | 'guest' | 'authenticated'
  user: AuthUser | null
  isPasswordRecovery: boolean
}

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = LoginInput & {
  fullName: string
}
