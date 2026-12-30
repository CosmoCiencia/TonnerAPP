import { useEffect, useMemo, useRef, useState } from 'react'

import { getDistributorCoordinates } from './coordinates'
import { loadGoogleMaps } from './googleMaps'
import { bogotaCenter, getDistributorPoints } from './mapPoints'
import StoreMapSelection from './StoreMapSelection'
import type { Distributor } from './types'

type GoogleStoresMapProps = {
  apiKey: string
  distributors: Distributor[]
  onUnavailable: () => void
}

export default function GoogleStoresMap({ apiKey, distributors, onUnavailable }: GoogleStoresMapProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<InstanceType<NonNullable<Window['google']>['maps']['Map']> | null>(null)
  const markersRef = useRef<Array<InstanceType<NonNullable<Window['google']>['maps']['Marker']>>>([])
  const [selectedId, setSelectedId] = useState<Distributor['id'] | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const points = useMemo(() => getDistributorPoints(distributors), [distributors])
  const selectedDistributor = points.find((point) => point.distributor.id === selectedId)?.distributor

  useEffect(() => {
    let cancelled = false
    const previousAuthFailure = window.gm_authFailure
    window.gm_authFailure = onUnavailable

    async function initializeMap() {
      if (!mapElementRef.current || mapRef.current) return

      try {
        await loadGoogleMaps(apiKey)
      } catch {
        if (!cancelled) onUnavailable()
        return
      }

      if (cancelled || !window.google?.maps || !mapElementRef.current) return

      mapRef.current = new window.google.maps.Map(mapElementRef.current, {
        center: { lat: bogotaCenter[0], lng: bogotaCenter[1] },
        clickableIcons: false,
        disableDefaultUI: true,
        fullscreenControl: false,
        gestureHandling: 'greedy',
        mapTypeControl: false,
        streetViewControl: false,
        zoom: 12,
        zoomControl: true,
      })

      mapRef.current.addListener('click', () => setSelectedId(null))
      setMapReady(true)
    }

    initializeMap()

    return () => {
      cancelled = true
      window.gm_authFailure = previousAuthFailure
    }
  }, [apiKey, onUnavailable])

  useEffect(() => {
    if (!mapReady || !window.google?.maps || !mapRef.current) return

    const googleMaps = window.google.maps
    const map = mapRef.current

    markersRef.current.forEach((marker) => marker.setMap(null))
    markersRef.current = []

    const bounds = new googleMaps.LatLngBounds()

    points.forEach(({ distributor, lat, lng }) => {
      const marker = new googleMaps.Marker({
        animation: googleMaps.Animation?.DROP,
        icon: {
          fillColor: '#2d59c7',
          fillOpacity: 1,
          path: googleMaps.SymbolPath.CIRCLE,
          scale: 9,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
        map,
        position: { lat, lng },
        title: distributor.name,
      })

      marker.addListener('click', () => {
        setSelectedId(distributor.id)
      })

      markersRef.current.push(marker)
      bounds.extend({ lat, lng })
    })

    if (points.length) {
      map.fitBounds(bounds, 42)
    } else {
      map.panTo({ lat: bogotaCenter[0], lng: bogotaCenter[1] })
      map.setZoom(12)
    }

    return () => {
      markersRef.current.forEach((marker) => marker.setMap(null))
      markersRef.current = []
    }
  }, [points, mapReady])

  const focusSelectedDistributor = () => {
    const coordinates = selectedDistributor ? getDistributorCoordinates(selectedDistributor) : null
    if (!coordinates || !mapRef.current) return

    mapRef.current.panTo({ lat: coordinates.lat, lng: coordinates.lng })
    mapRef.current.setZoom(15)
  }

  return (
    <>
      <div
        ref={mapElementRef}
        className="catalog-real-map catalog-real-map--google"
        aria-label="Mapa Google de puntos de venta"
      />
      {selectedDistributor ? (
        <StoreMapSelection
          distributor={selectedDistributor}
          onFocus={focusSelectedDistributor}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </>
  )
}
