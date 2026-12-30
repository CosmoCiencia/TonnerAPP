import { lazy, Suspense, useCallback, useState } from 'react'

import type { Position } from '../../services/device'
import LeafletStoresMap from './LeafletStoresMap'
import type { Distributor } from './types'

const GoogleStoresMap = lazy(() => import('./GoogleStoresMap'))
const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim()

/** Con clave usa Google Maps. Sin clave, o si Google falla, usa el mapa libre de OpenStreetMap. */
export type StoresMapProps = {
  distributors: Distributor[]
  /** Dónde está la persona. Con esto el mapa abre en los puntos que le quedan cerca. */
  me: Position | null
  distances: Map<Distributor['id'], number>
}

export default function StoresMap(props: StoresMapProps) {
  const [googleUnavailable, setGoogleUnavailable] = useState(false)
  const handleUnavailable = useCallback(() => setGoogleUnavailable(true), [])

  if (!googleMapsApiKey || googleUnavailable) return <LeafletStoresMap {...props} />

  return (
    <Suspense fallback={null}>
      <GoogleStoresMap apiKey={googleMapsApiKey} onUnavailable={handleUnavailable} {...props} />
    </Suspense>
  )
}
