import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import { getDistributorCoordinates } from './coordinates'
import { bogotaCenter, getDistributorPoints, getNearView, type DistributorPoint } from './mapPoints'
import StoreMapSelection from './StoreMapSelection'
import type { StoresMapProps } from './StoresMap'
import type { Distributor } from './types'

const GROUP_DISTANCE = 42
const SPREAD_ZOOM = 16

/** Junta los puntos que se montan en pantalla. Muy cerca los separa, aunque compartan dirección. */
function groupPoints(map: L.Map, points: DistributorPoint[]): DistributorPoint[][] {
  const zoom = map.getZoom()
  const isSpread = zoom >= SPREAD_ZOOM
  const groups: Array<{ at: L.Point; points: DistributorPoint[] }> = []

  points.forEach((point) => {
    const at = map.project([point.lat, point.lng], zoom)
    const near = groups.find((group) => group.at.distanceTo(at) < (isSpread ? 18 : GROUP_DISTANCE))

    if (near) near.points.push(point)
    else groups.push({ at, points: [point] })
  })

  if (!isSpread) return groups.map((group) => group.points)

  return groups.flatMap((group) =>
    group.points.map((point, index) => {
      if (group.points.length === 1) return [point]
      const angle = (index / group.points.length) * Math.PI * 2
      const radius = 14 + group.points.length * 4
      const { lat, lng } = map.unproject(group.at.add([Math.cos(angle) * radius, Math.sin(angle) * radius]), zoom)
      return [{ ...point, lat, lng }]
    }),
  )
}

export default function LeafletStoresMap({ distributors, me, distances }: StoresMapProps) {
  const mapElementRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const [selectedId, setSelectedId] = useState<Distributor['id'] | null>(null)

  const points = useMemo(() => getDistributorPoints(distributors), [distributors])
  const selectedDistributor = points.find((point) => point.distributor.id === selectedId)?.distributor

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return

    const isTouchViewport = window.matchMedia('(hover: none), (pointer: coarse)').matches
    const map = L.map(mapElementRef.current, {
      attributionControl: false,
      dragging: !isTouchViewport,
      scrollWheelZoom: !isTouchViewport,
      touchZoom: true,
      zoomControl: true,
    }).setView(bogotaCenter, 12)

    L.control.attribution({ position: 'topright', prefix: false }).addTo(map)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      maxNativeZoom: 19,
      maxZoom: 19,
      // Request only visible tiles, and let the browser honour cache headers.
      keepBuffer: 0,
      updateWhenIdle: true,
    }).addTo(map)

    markersRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    const invalidateMapSize = () => map.invalidateSize()
    const initialFrame = window.requestAnimationFrame(invalidateMapSize)
    const secondFrame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(invalidateMapSize)
    })
    window.addEventListener('resize', invalidateMapSize)

    map.on('click', () => setSelectedId(null))

    return () => {
      map.off('click')
      window.cancelAnimationFrame(initialFrame)
      window.cancelAnimationFrame(secondFrame)
      window.removeEventListener('resize', invalidateMapSize)
      map.remove()
      mapRef.current = null
      markersRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const markers = markersRef.current
    if (!map || !markers) return

    const icon = L.divIcon({
      className: 'catalog-map-pin',
      html: '<span></span>',
      iconAnchor: [13, 28],
      iconSize: [26, 28],
      popupAnchor: [0, -24],
    })

    const drawMarkers = () => {
      markers.clearLayers()

      groupPoints(map, points).forEach((group) => {
        if (group.length === 1) {
          const [{ distributor, lat, lng }] = group
          const marker = L.marker([lat, lng], { icon, title: distributor.name }).addTo(markers)
          marker.on('click', () => setSelectedId(distributor.id))
          return
        }

        const bounds = L.latLngBounds(group.map(({ lat, lng }) => [lat, lng]))
        const size = group.length > 9 ? 46 : 40
        const cluster = L.marker(bounds.getCenter(), {
          icon: L.divIcon({ className: 'catalog-map-cluster', html: String(group.length), iconSize: [size, size] }),
          title: `${group.length} puntos de venta`,
        }).addTo(markers)

        cluster.on('click', () => {
          setSelectedId(null)
          const zoom = Math.max(map.getZoom() + 2, map.getBoundsZoom(bounds, false, L.point(48, 48)))
          map.flyTo(bounds.getCenter(), Math.min(zoom, SPREAD_ZOOM), { duration: 0.6 })
        })
      })
    }

    map.on('zoomend', drawMarkers)

    const meMarker = me
      ? L.marker([me.lat, me.lng], {
          icon: L.divIcon({ className: 'catalog-map-me', html: '<span></span>', iconSize: [22, 22] }),
          interactive: false,
          title: 'Estás aquí',
          zIndexOffset: 1000,
        }).addTo(map)
      : null

    if (me && points.length) {
      const view = getNearView(points, me, distances)
      map.fitBounds(L.latLngBounds(view.map(({ lat, lng }) => [lat, lng])), { maxZoom: 14, padding: [44, 44] })
    } else if (points.length) {
      map.fitBounds(L.latLngBounds(points.map(({ lat, lng }) => [lat, lng])), {
        maxZoom: 12,
        padding: [24, 24],
      })
    } else {
      map.setView(bogotaCenter, 12)
    }
    drawMarkers()

    return () => {
      map.off('zoomend', drawMarkers)
      meMarker?.remove()
    }
  }, [points, me, distances])

  const focusSelectedDistributor = () => {
    const coordinates = selectedDistributor ? getDistributorCoordinates(selectedDistributor) : null
    if (!coordinates || !mapRef.current) return

    mapRef.current.flyTo([coordinates.lat, coordinates.lng], 15, {
      duration: 0.7,
    })
  }

  return (
    <>
      <div ref={mapElementRef} className="catalog-real-map" aria-label="Mapa real de puntos de venta" />
      {selectedDistributor ? (
        <StoreMapSelection
          distributor={selectedDistributor}
          distanceKm={distances.get(selectedDistributor.id)}
          onFocus={focusSelectedDistributor}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </>
  )
}
