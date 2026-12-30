import { getDistributorCoordinates } from './coordinates'
import type { Distributor } from './types'

export type DistributorPoint = {
  distributor: Distributor
  lat: number
  lng: number
}

export const bogotaCenter: [number, number] = [4.6062, -74.1057]

export function getDistributorPoints(distributors: Distributor[]) {
  return distributors
    .map((distributor) => {
      const coordinates = getDistributorCoordinates(distributor)
      if (!coordinates) return null

      return {
        distributor,
        lat: coordinates.lat,
        lng: coordinates.lng,
      }
    })
    .filter((point): point is DistributorPoint => Boolean(point))
}

const NEAR_COUNT = 3

/** Lo que el mapa debe mostrar al abrir cerca de la persona: ella y sus puntos más cercanos. */
export function getNearView(
  points: DistributorPoint[],
  me: { lat: number; lng: number },
  distances: Map<string, number>,
) {
  const nearest = [...points]
    .sort((first, second) => (distances.get(first.distributor.id) ?? 0) - (distances.get(second.distributor.id) ?? 0))
    .slice(0, NEAR_COUNT)

  return [me, ...nearest.map(({ lat, lng }) => ({ lat, lng }))]
}
