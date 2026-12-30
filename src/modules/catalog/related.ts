import type { Product } from './types'

/** Productos parecidos: primero los del mismo tipo y después los demás de su línea. */
export function getRelatedProducts(product: Product, products: Product[], count = 4) {
  const sameLine = products.filter((item) => item.line === product.line && item.id !== product.id)
  const sameSegment = sameLine.filter((item) => item.segment && item.segment === product.segment)

  return [...sameSegment, ...sameLine.filter((item) => !sameSegment.includes(item))].slice(0, count)
}
