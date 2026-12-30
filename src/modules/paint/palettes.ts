import type { TonnerLineKey } from '../../data/tonnerLines'
import type { Product, ProductTone } from '../catalog/types'

export type PaintColor = { name: string; code: string; hex: string }
export type ColorRow = PaintColor & { line: string | null }
export type PaintPalettes = Record<TonnerLineKey, PaintColor[]>

const isHex = (value?: string): value is string => /^#[0-9a-f]{6}$/i.test(value ?? '')
const getColorKey = (code: string, hex: string) => `${code}-${hex}`.toLowerCase()

/**
 * Colores de cada material. Salen de los productos de esa línea, más los de la tabla general de colores.
 * Un color de la tabla sin línea solo va en todas si ningún producto lo usa.
 */
export function buildPalettes(products: Product[], colorRows: ColorRow[]): PaintPalettes {
  const lines: Record<TonnerLineKey, Map<string, PaintColor>> = {
    arquitectonica: new Map(),
    industrial: new Map(),
    automotriz: new Map(),
    maderas: new Map(),
  }
  const usedByProducts = new Set<string>()
  const add = (line: Map<string, PaintColor>, tone: ProductTone) => {
    if (!isHex(tone.hex)) return
    const code = tone.code || tone.name || tone.hex
    const key = getColorKey(code, tone.hex)
    if (!line.has(key)) line.set(key, { name: tone.name || code, code, hex: tone.hex })
  }

  products.forEach((product) => {
    product.colors.forEach((tone) => {
      if (tone.code) usedByProducts.add(tone.code.toLowerCase())
      if (lines[product.line]) add(lines[product.line], tone)
    })
  })

  colorRows.forEach((row) => {
    if (row.line) {
      if (row.line in lines) add(lines[row.line as TonnerLineKey], row)
    } else if (!usedByProducts.has(row.code.toLowerCase())) {
      Object.values(lines).forEach((line) => add(line, row))
    }
  })

  return {
    arquitectonica: [...lines.arquitectonica.values()],
    industrial: [...lines.industrial.values()],
    automotriz: [...lines.automotriz.values()],
    maderas: [...lines.maderas.values()],
  }
}
