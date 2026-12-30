import { normalizeText } from '../../services/textFormat.ts'
import type { Distributor } from './types'

export type StoreCity = { key: string; label: string; count: number }

const MAX_SUGGESTIONS = 5

/** Ciudades con puntos de venta, sin repetir las que solo cambian en tildes o mayúsculas. */
export function getStoreCities(stores: Distributor[]): StoreCity[] {
  const cities = new Map<string, StoreCity>()

  stores.forEach((store) => {
    const label = store.city.trim()
    if (!label) return

    const key = normalizeText(label)
    const city = cities.get(key)
    if (city) city.count += 1
    else cities.set(key, { key, label, count: 1 })
  })

  return [...cities.values()].sort((first, second) => first.label.localeCompare(second.label, 'es'))
}

export function suggestCities(cities: StoreCity[], text: string) {
  const search = normalizeText(text)
  return search ? cities.filter((city) => city.key.includes(search)).slice(0, MAX_SUGGESTIONS) : []
}

export function filterStores(stores: Distributor[], text: string) {
  const search = normalizeText(text)
  if (!search) return stores

  return stores.filter((store) => normalizeText(`${store.city} ${store.address} ${store.name}`).includes(search))
}
