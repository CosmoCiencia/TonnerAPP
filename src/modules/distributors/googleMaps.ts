let googleMapsLoader: Promise<void> | null = null

declare global {
  interface Window {
    gm_authFailure?: () => void
    google?: {
      maps: {
        Animation?: {
          DROP: number
        }
        LatLngBounds: new () => {
          extend: (point: { lat: number; lng: number }) => void
        }
        Map: new (
          element: HTMLElement,
          options: {
            center: { lat: number; lng: number }
            clickableIcons?: boolean
            disableDefaultUI?: boolean
            fullscreenControl?: boolean
            gestureHandling?: string
            mapTypeControl?: boolean
            streetViewControl?: boolean
            zoom: number
            zoomControl?: boolean
          },
        ) => {
          addListener: (eventName: string, callback: () => void) => void
          fitBounds: (bounds: unknown, padding?: number) => void
          panTo: (point: { lat: number; lng: number }) => void
          setZoom: (zoom: number) => void
        }
        Marker: new (options: {
          animation?: number
          icon?: {
            fillColor: string
            fillOpacity: number
            path: number
            scale: number
            strokeColor: string
            strokeWeight: number
          }
          map: unknown
          position: { lat: number; lng: number }
          title: string
        }) => {
          addListener: (eventName: string, callback: () => void) => void
          setMap: (map: unknown | null) => void
        }
        InfoWindow: new (options: { content: string }) => {
          open: (options: { anchor: unknown; map: unknown }) => void
        }
        SymbolPath: {
          CIRCLE: number
        }
      }
    }
  }
}

export function loadGoogleMaps(apiKey: string) {
  if (window.google?.maps) return Promise.resolve()
  if (googleMapsLoader) return googleMapsLoader

  googleMapsLoader = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>('script[data-tonner-google-maps]')
    const script = existingScript ?? document.createElement('script')
    const cleanup = () => {
      window.clearTimeout(timeout)
      script.removeEventListener('load', onLoad)
      script.removeEventListener('error', onError)
    }
    const onError = () => {
      cleanup()
      reject(new Error('No fue posible cargar Google Maps.'))
    }
    const onLoad = () => {
      if (!window.google?.maps) return onError()
      cleanup()
      resolve()
    }
    const timeout = window.setTimeout(onError, 10000)
    script.addEventListener('load', onLoad, { once: true })
    script.addEventListener('error', onError, { once: true })
    if (!existingScript) {
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`
      script.async = true
      script.defer = true
      script.dataset.tonnerGoogleMaps = 'true'
      document.head.appendChild(script)
    }
  })

  return googleMapsLoader
}
