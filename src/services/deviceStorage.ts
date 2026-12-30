/** Todo lo que la app guarda en el celular pasa por aquí. */
const FAVORITES_KEY = 'tonnerapp-favorites-v1'
const SETTINGS_KEY = 'tonnerapp-settings-v1'
const getContactKey = (userId: string) => `tonnerapp-profile-${userId}`

// Claves de versiones anteriores que ya no se usan.
const LEGACY_FAVORITES_KEY = 'tonnerapp-favorite-products'
const LEGACY_HUB_PROFILE_KEY = 'tonnerapp-hub-profile'

export type Favorites = { products: Set<string>; stores: Set<string> }
export type ContactData = { phone: string; city: string }
/** `auto` oscurece la app cuando el celular está en modo oscuro. */
export type Settings = { theme: 'light' | 'auto'; haptics: boolean }

const readJson = (key: string): unknown => {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

const writeJson = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn('[Tonner] No se pudo guardar en el celular:', error)
  }
}

const toIdSet = (value: unknown) => new Set(Array.isArray(value) ? value.map(String) : [])

export function loadFavorites(): Favorites {
  const saved = readJson(FAVORITES_KEY) as { catalogProducts?: unknown; stores?: unknown } | null
  if (saved) return { products: toIdSet(saved.catalogProducts), stores: toIdSet(saved.stores) }

  return { products: toIdSet(readJson(LEGACY_FAVORITES_KEY)), stores: new Set() }
}

export function saveFavorites({ products, stores }: Favorites) {
  writeJson(FAVORITES_KEY, { catalogProducts: [...products], stores: [...stores] })
}

export function loadContactData(userId: string): ContactData {
  const saved = readJson(getContactKey(userId)) as Partial<ContactData> | null
  return { phone: saved?.phone ?? '', city: saved?.city ?? '' }
}

export function saveContactData(userId: string, { phone, city }: ContactData) {
  writeJson(getContactKey(userId), { phone, city })
}

/** Las preferencias son del celular, no de la cuenta: siguen ahí al cerrar la sesión. */
export function loadSettings(): Settings {
  const saved = readJson(SETTINGS_KEY) as Partial<Settings> | null
  return { theme: saved?.theme === 'auto' ? 'auto' : 'light', haptics: saved?.haptics !== false }
}

export function saveSettings(settings: Settings) {
  writeJson(SETTINGS_KEY, settings)
}

const SEEN_NEWS_KEY = 'tonnerapp-seen-news'

/** Dice si la persona ya abrió las novedades de esta versión. */
export const hasSeenNews = (version: string) => readJson(SEEN_NEWS_KEY) === version
export const markNewsSeen = (version: string) => writeJson(SEEN_NEWS_KEY, version)

/** Quita el nombre y el correo que versiones anteriores dejaban guardados aunque se cerrara la sesión. */
export function clearLegacyData() {
  window.localStorage.removeItem(LEGACY_HUB_PROFILE_KEY)
}

export function clearUserData(userId: string) {
  window.localStorage.removeItem(getContactKey(userId))
  window.localStorage.removeItem(FAVORITES_KEY)
  window.localStorage.removeItem(LEGACY_FAVORITES_KEY)
  clearLegacyData()
}
