import { normalizeText } from '../../services/textFormat.ts'
import type { Product } from './types'

const MAX_RESULTS = 6

export function searchProducts(products: Product[], text: string) {
  const search = normalizeText(text)
  if (search.length < 2) return []

  return products
    .filter((product) =>
      normalizeText(
        [
          product.name,
          product.line,
          product.segment,
          product.description,
          ...product.uses,
          ...product.characteristics,
          ...product.presentations,
        ].join(' '),
      ).includes(search),
    )
    .slice(0, MAX_RESULTS)
}
