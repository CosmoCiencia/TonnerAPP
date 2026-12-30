import type { TonnerLineKey } from '../../data/tonnerLines'

export interface ProductTone {
  name: string
  code?: string
  hex?: string
}

export interface Product {
  id: string
  name: string
  line: TonnerLineKey
  segment?: string
  description: string
  characteristics: string[]
  uses: string[]
  colors: ProductTone[]
  presentations: string[]
  image_url?: string
  datasheet_url?: string
}
