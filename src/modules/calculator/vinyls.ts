import type { Product } from '../catalog/types'
import { CONTAINER_GALLONS } from './paintMath.ts'

/** Envases del producto que la calculadora sabe contar. */
export const getContainers = (product: Product) =>
  product.presentations
    .filter((name) => CONTAINER_GALLONS[name])
    .map((name) => ({ name, gallons: CONTAINER_GALLONS[name] }))

/** Por ahora la calculadora es solo de vinilos, como lo pidió Tonner. */
export const isVinyl = (product: Product) =>
  Boolean(product.segment?.toLowerCase().startsWith('vinilo')) && getContainers(product).length > 0
