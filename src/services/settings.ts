import { useSyncExternalStore } from 'react'

import { loadSettings, saveSettings, type Settings } from './deviceStorage'

const DARK_QUERY = '(prefers-color-scheme: dark)'
const BAR_COLORS = { light: '#ffffff', dark: '#0b1733' }

let settings: Settings | null = null
const listeners = new Set<() => void>()

export function getSettings() {
  settings ??= loadSettings()
  return settings
}

/** Pone el aspecto claro u oscuro en toda la app. */
function applyTheme() {
  const theme = getSettings().theme === 'auto' && window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[theme])
}

/** Se llama una vez al abrir: aplica el aspecto y lo cambia si el celular pasa de claro a oscuro. */
export function startTheme() {
  applyTheme()
  window.matchMedia(DARK_QUERY).addEventListener?.('change', applyTheme)
}

export function updateSettings(values: Partial<Settings>) {
  settings = { ...getSettings(), ...values }
  saveSettings(settings)
  applyTheme()
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSettings = () => useSyncExternalStore(subscribe, getSettings)
