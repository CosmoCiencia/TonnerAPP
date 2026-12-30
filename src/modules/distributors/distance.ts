import { getDistributorCoordinates } from './coordinates.ts'
import type { Distributor } from './types'

type Place = { lat: number; lng: number }

const EARTH_KM = 6371
const toRadians = (degrees: number) => (degrees * Math.PI) / 180

/** Distancia en línea recta entre dos lugares, en kilómetros. */
export function getDistanceKm(from: Place, to: Place) {
  const lat = toRadians(to.lat - from.lat)
  const lng = toRadians(to.lng - from.lng)
  const a =
    Math.sin(lat / 2) ** 2 + Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(lng / 2) ** 2

  return 2 * EARTH_KM * Math.asin(Math.sqrt(a))
}

/** 0,84 → «850 m», 1,23 → «1,2 km», 35,4 → «35 km». */
export function formatDistance(km: number) {
  if (km < 0.95) return `${Math.max(50, Math.round(km * 20) * 50)} m`
  return `${km.toLocaleString('es-CO', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`
}

/** Distancia de cada punto de venta a la persona. Los que no tienen ubicación no aparecen. */
export function getStoreDistances(stores: Distributor[], from: Place) {
  const distances = new Map<Distributor['id'], number>()

  stores.forEach((store) => {
    const coordinates = getDistributorCoordinates(store)
    if (coordinates) distances.set(store.id, getDistanceKm(from, coordinates))
  })

  return distances
}

/** Del más cercano al más lejano. Los que no tienen ubicación quedan al final, en su orden. */
export function sortByDistance(stores: Distributor[], distances: Map<Distributor['id'], number>) {
  return [...stores].sort(
    (first, second) => (distances.get(first.id) ?? Infinity) - (distances.get(second.id) ?? Infinity),
  )
}
