import type { Session } from '@supabase/supabase-js'

import { requireSupabase } from '../lib/supabase'
import type { AccountStatus, AccountType, AuthUser, UserRole } from './auth.types'

type ProfileRow = {
  full_name: string | null
  role: UserRole | null
  cup_user_type: AccountType | null
  status?: AccountStatus | null
}

let lastUser: AuthUser | null = null

async function createMissingProfile(fullName: string) {
  const { data, error } = await requireSupabase()
    .rpc('upsert_own_customer_profile', {
      profile_full_name: fullName,
      access_code: null,
      requested_cup_user_type: 'public',
    })
    .single()

  if (error) {
    console.error('[Cuentas] No se pudo crear el perfil que faltaba:', error)
    return null
  }

  return data as ProfileRow
}

/** Une la sesión con su perfil. El perfil solo se crea cuando la base confirma que no existe, nunca por un error de red. */
export async function getSessionUser(session: Session | null): Promise<AuthUser | null> {
  const account = session?.user
  if (!account?.email) return null

  const accountName = String(account.user_metadata?.full_name || account.email)
  const { data, error } = await requireSupabase()
    .from('profiles')
    .select('full_name,role,cup_user_type,status')
    .eq('id', account.id)
    .maybeSingle()

  if (error) {
    console.warn('[Cuentas] No se pudo leer el perfil:', error)
    if (lastUser?.id === account.id) return lastUser
  }

  const profile = data || error ? (data as ProfileRow | null) : await createMissingProfile(accountName)

  lastUser = {
    id: account.id,
    email: account.email,
    fullName: profile?.full_name || accountName,
    accountType: profile?.cup_user_type ?? 'public',
    role: profile?.role ?? 'customer',
    status: profile?.status ?? 'active',
  }

  return lastUser
}

export async function updateProfileFullName(userId: string, fullName: string) {
  const { error } = await requireSupabase().from('profiles').update({ full_name: fullName }).eq('id', userId)

  if (error) {
    console.error('[Cuentas] No se pudo guardar el nombre:', error)
    throw new Error('No se pudieron guardar tus datos. Revisa tu internet e intenta de nuevo.')
  }

  if (lastUser?.id === userId) lastUser = { ...lastUser, fullName }
}
