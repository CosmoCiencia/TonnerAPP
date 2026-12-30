import { supabase } from '../../lib/supabase'
import { createLiveData } from '../../services/liveData'
import { formatTitle } from '../../services/textFormat'
import { useLoaded } from '../../services/useLoaded'
import type { Product, ProductTone } from './types'

type ProductRow = Pick<Product, 'id' | 'name' | 'line'> & {
  segment: string | null
  description: string | null
  characteristics: string[] | null
  uses: string[] | null
  colors: ProductTone[] | null
  presentations: string[] | null
  image_url: string | null
  datasheet_url: string | null
}

const toProduct = (row: ProductRow): Product => ({
  id: row.id,
  name: formatTitle(row.name),
  line: row.line,
  segment: row.segment ? formatTitle(row.segment) : undefined,
  description: row.description ?? '',
  characteristics: row.characteristics ?? [],
  uses: row.uses ?? [],
  colors: row.colors ?? [],
  presentations: row.presentations ?? [],
  image_url: row.image_url ?? undefined,
  datasheet_url: row.datasheet_url ?? undefined,
})

async function loadRemoteProducts() {
  if (!supabase) return null

  const { data, error } = await supabase
    .from('tonner_catalog_products')
    .select('id,name,line,segment,description,characteristics,uses,colors,presentations,image_url,datasheet_url')
    .eq('is_active', true)
    .order('sort_order')
    .order('name')

  if (error) throw error
  return data.length ? (data as ProductRow[]).map(toProduct) : null
}

const loadSavedProducts = async () =>
  ((await import('../../data/respaldo/productos.json')).default as ProductRow[]).map(toProduct)

export const getProducts = createLiveData(loadRemoteProducts, loadSavedProducts)

/** `null` mientras cargan. */
export const useProducts = () => useLoaded(getProducts)
