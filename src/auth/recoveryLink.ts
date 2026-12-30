/** Lee las llaves de un enlace para recuperar la contraseña. Cualquier otro enlace se ignora. */
export function readRecoveryTokens(urlString: string) {
  const url = new URL(urlString)
  const params = new URLSearchParams([
    ...new URLSearchParams(url.search),
    ...new URLSearchParams(url.hash.replace(/^#/, '')),
  ])
  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')

  if (params.get('type') !== 'recovery' || !accessToken || !refreshToken) return null

  return { access_token: accessToken, refresh_token: refreshToken }
}
