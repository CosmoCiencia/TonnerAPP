const messages: Record<string, string> = {
  invalid_credentials: 'El correo o la contraseña no coinciden.',
  email_not_confirmed: 'Confirma tu correo antes de entrar.',
  user_already_exists: 'Ya hay una cuenta con ese correo. Inicia sesión.',
  email_exists: 'Ya hay una cuenta con ese correo. Inicia sesión.',
  email_address_invalid: 'Revisa el correo: parece que está mal escrito.',
  validation_failed: 'Revisa el correo: parece que está mal escrito.',
  weak_password: 'Esa contraseña es muy fácil. Usa una más larga, con letras y números.',
  same_password: 'La contraseña nueva debe ser distinta de la anterior.',
  signup_disabled: 'En este momento no se pueden crear cuentas.',
  user_banned: 'Esta cuenta está suspendida. Escríbenos desde Atención al cliente.',
  over_request_rate_limit: 'Hiciste muchos intentos seguidos. Espera unos minutos.',
  over_email_send_rate_limit: 'Ya te enviamos varios correos. Espera unos minutos.',
  session_expired: 'Tu sesión se venció. Inicia sesión otra vez.',
  session_not_found: 'Tu sesión se venció. Inicia sesión otra vez.',
}

type ServiceError = { code?: string; name?: string; status?: number }

/** Convierte los errores del servicio de cuentas, que llegan en inglés, en algo que la persona entienda. */
export function toAuthError(error: ServiceError, fallback: string) {
  if (error.code && messages[error.code]) return new Error(messages[error.code])
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return new Error('No hay conexión. Revisa tu internet e intenta de nuevo.')
  }

  return new Error(fallback)
}
