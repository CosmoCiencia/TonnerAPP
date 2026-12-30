const APP_LINK_HOST = 'tonner-app.vercel.app'
const CUSTOM_URL_SCHEME = 'com.tonner.tonnerapp:'

/** Dirección de una pantalla para mandarla por fuera de la app. */
export const getShareUrl = (path: string) => `https://${APP_LINK_HOST}${path}`

const parseUrl = (value: string) => {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

/** Pantalla que abre un enlace que llega de afuera. Las llaves de sesión que trae el enlace nunca pasan a la dirección. */
export function getAppPath(urlString: string) {
  const url = parseUrl(urlString)
  if (!url) return null

  const isWebLink = url.protocol === 'https:' && url.host === APP_LINK_HOST
  if (!isWebLink && url.protocol !== CUSTOM_URL_SCHEME) return null

  const path = isWebLink || !url.host ? url.pathname : `/${url.host}${url.pathname}`
  const search = url.searchParams.has('access_token') ? '' : url.search

  return `${path || '/'}${search}`
}
