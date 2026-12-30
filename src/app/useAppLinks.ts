import { useEffect, useRef } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../auth/auth.context'
import { getAppPath } from './appLinks'

/** Abre dentro de la app los enlaces que llegan de afuera, como el de recuperar la contraseña. */
export function useAppLinks() {
  const { openRecoveryLink } = useAuth()
  const navigate = useNavigate()
  const openLinkRef = useRef<(url: string) => Promise<void>>(undefined)

  useEffect(() => {
    openLinkRef.current = async (url) => {
      const path = getAppPath(url)
      if (!path) return

      try {
        await openRecoveryLink(url)
      } catch (error) {
        console.error('[Enlaces] No se pudo abrir el enlace de recuperación:', error)
      }

      navigate(path, { replace: true })
    }
  }, [navigate, openRecoveryLink])

  useEffect(() => {
    const listener = CapacitorApp.addListener('appUrlOpen', ({ url }) => void openLinkRef.current?.(url))

    return () => {
      void listener.then((handle) => handle.remove())
    }
  }, [])
}
