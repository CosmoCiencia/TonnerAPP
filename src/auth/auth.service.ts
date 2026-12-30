import type { AuthChangeEvent } from '@supabase/supabase-js'

import { requireSupabase, supabase } from '../lib/supabase'
import type { AuthUser, LoginInput, RegisterInput } from './auth.types'
import { toAuthError } from './authErrors'
import { getSessionUser } from './profile.service'
import { readRecoveryTokens } from './recoveryLink'

const FALLBACK_RECOVERY_URL = 'https://tonner-app.vercel.app/reset-password'

const cleanEmail = (email: string) => email.trim().toLowerCase()

/** Avisa quién tiene la sesión al abrir la app y cada vez que cambia. */
export function onAuthStateChange(callback: (event: AuthChangeEvent, user: AuthUser | null) => void) {
  if (!supabase) {
    callback('INITIAL_SESSION', null)
    return () => {}
  }

  // Si llegan dos cambios seguidos, solo cuenta el último.
  let latestChange = 0
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    latestChange += 1
    const change = latestChange

    getSessionUser(session)
      .catch((error) => {
        console.error('[Cuentas] No se pudo leer la sesión:', error)
        return null
      })
      .then((user) => {
        if (change === latestChange) callback(event, user)
      })
  })

  return () => data.subscription.unsubscribe()
}

export async function signIn({ email, password }: LoginInput) {
  const { data, error } = await requireSupabase().auth.signInWithPassword({ email: cleanEmail(email), password })
  if (error) throw toAuthError(error, 'No se pudo iniciar sesión. Intenta de nuevo.')

  const user = await getSessionUser(data.session)
  if (!user) throw new Error('No se pudo iniciar sesión. Intenta de nuevo.')

  return user
}

export async function signUp({ email, fullName, password }: RegisterInput) {
  const { data, error } = await requireSupabase().auth.signUp({
    email: cleanEmail(email),
    password,
    options: { data: { full_name: fullName.trim() } },
  })
  if (error) throw toAuthError(error, 'No se pudo crear la cuenta. Intenta de nuevo.')

  // La base crea el perfil sola al registrarse (migración 019).
  const user = await getSessionUser(data.session)
  if (!user) throw new Error('Tu cuenta quedó creada. Confírmala desde tu correo para entrar.')

  return user
}

export async function signOut() {
  const { error } = await requireSupabase().auth.signOut()
  if (error) throw toAuthError(error, 'No se pudo cerrar la sesión. Intenta de nuevo.')
}

export async function deleteOwnAccount() {
  const client = requireSupabase()
  const { data, error } = await client.functions.invoke<{ ok?: boolean; error?: string }>('delete-account', {
    method: 'POST',
    body: {},
  })

  if (error) throw new Error('No se pudo eliminar la cuenta. Verifica tu conexión e intenta nuevamente.')
  if (!data?.ok) throw new Error(data?.error || 'No se pudo eliminar la cuenta.')

  const { error: signOutError } = await client.auth.signOut({ scope: 'local' })
  if (signOutError) console.error('[Cuentas] Cuenta eliminada, pero la sesión no se limpió:', signOutError)
}

function getRecoveryUrl() {
  const configuredUrl = import.meta.env.VITE_PASSWORD_RECOVERY_REDIRECT_URL?.trim()
  if (configuredUrl) return configuredUrl

  return window.location.protocol.startsWith('http')
    ? `${window.location.origin}/reset-password`
    : FALLBACK_RECOVERY_URL
}

export async function sendPasswordRecoveryEmail(email: string) {
  const { error } = await requireSupabase().auth.resetPasswordForEmail(cleanEmail(email), {
    redirectTo: getRecoveryUrl(),
  })
  if (error) throw toAuthError(error, 'No se pudo enviar el enlace. Intenta de nuevo.')
}

/** Abre la sesión del enlace que llega al correo. Devuelve `false` si el enlace no es de recuperación. */
export async function openRecoverySession(url: string) {
  const tokens = readRecoveryTokens(url)
  if (!tokens) return false

  const { error } = await requireSupabase().auth.setSession(tokens)
  if (error) throw toAuthError(error, 'El enlace ya no sirve. Pide uno nuevo.')

  return true
}

export async function updatePassword(password: string) {
  const { error } = await requireSupabase().auth.updateUser({ password })
  if (error) throw toAuthError(error, 'No se pudo cambiar la contraseña. Pide un enlace nuevo.')
}
