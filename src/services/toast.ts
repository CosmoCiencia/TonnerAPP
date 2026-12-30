import { useSyncExternalStore } from 'react'

/** Aviso corto que sale abajo y se va solo. */
const VISIBLE_MS = 2600

let message: { id: number; text: string } | null = null
let timer = 0
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

export function showToast(text: string) {
  window.clearTimeout(timer)
  message = { id: Date.now(), text }
  notify()
  timer = window.setTimeout(() => {
    message = null
    notify()
  }, VISIBLE_MS)
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useToast = () => useSyncExternalStore(subscribe, () => message)
