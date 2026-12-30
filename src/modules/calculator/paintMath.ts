// Fórmula de Tonner para vinilos: alto × largo, y cada mano se divide por su rendimiento.
// La primera mano rinde 20 m² por galón y la segunda 25. Se aconsejan 2 manos.
export const VINYL_YIELDS = [20, 25]
export const ADVISED_COATS = 2

export const CONTAINER_GALLONS: Record<string, number> = {
  'Cuñete de 5 galones': 5,
  'Balde 2.5 galones': 2.5,
  'Balde de 2.5 galones': 2.5,
  Galón: 1,
  'Cuarto de galón': 0.25,
}

export type Container = { name: string; gallons: number }
export type Purchase = Array<Container & { count: number }>

export const toNumber = (value: string) => {
  const parsed = Number(value.trim().replace(',', '.'))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

/** Galones de cada mano, redondeados hacia arriba a la centésima para que la suma cuadre en pantalla. */
export const getCoatGallons = (area: number, coats: number) =>
  VINYL_YIELDS.slice(0, coats).map((rate) => Math.ceil((area / rate) * 100 - 1e-6) / 100)

/** Envases que alcanzan, con poco sobrante y sin llenar al cliente de tarros pequeños. */
export function getPurchase(gallons: number, containers: Container[]): Purchase {
  const sizes = [...containers].sort((first, second) => second.gallons - first.gallons)
  let best: { score: number; picked: Purchase } | null = null

  const search = (index: number, missing: number, picked: Purchase, total: number, count: number) => {
    const score = total + count * 0.2
    if (best && score >= best.score) return
    if (missing <= 1e-9) {
      best = { score, picked }
      return
    }

    const size = sizes[index]
    if (!size) return

    const most = Math.ceil(missing / size.gallons - 1e-9)
    for (let units = most; units >= Math.max(0, most - 3); units -= 1) {
      search(
        index + 1,
        missing - units * size.gallons,
        units ? [...picked, { ...size, count: units }] : picked,
        total + units * size.gallons,
        count + units,
      )
    }
  }

  if (gallons > 0) search(0, gallons, [], 0, 0)
  return (best as { picked: Purchase } | null)?.picked ?? []
}

export function getContainerLabel(name: string, count: number) {
  const label = name.replace(/^Balde (de )?2\.5/, 'Balde de 2,5')
  if (count === 1) return label

  return label
    .replace(/^Cuñete/, 'Cuñetes')
    .replace(/^Balde/, 'Baldes')
    .replace(/^Galón$/, 'Galones')
    .replace(/^Cuarto/, 'Cuartos')
}
