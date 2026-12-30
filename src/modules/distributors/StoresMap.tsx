import { lazy, Suspense, useCallback, useState } from 'react'

import LeafletStoresMap from './LeafletStoresMap'
import type { Distributor } from './types'

const GoogleStoresMap = lazy(() => import('./GoogleStoresMap'))
const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim()

/** Con clave usa Google Maps. Sin clave, o si Google falla, usa el mapa libre de OpenStreetMap. */
export default function StoresMap({ distributors }: { distributors: Distributor[] }) {
  const [googleUnavailable, setGoogleUnavailable] = useState(false)
  const handleUnavailable = useCallback(() => setGoogleUnavailable(true), [])

  if (!googleMapsApiKey || googleUnavailable) return <LeafletStoresMap distributors={distributors} />

  return (
    <Suspense fallback={null}>
      <GoogleStoresMap apiKey={googleMapsApiKey} distributors={distributors} onUnavailable={handleUnavailable} />
    </Suspense>
  )
}
