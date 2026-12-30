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
