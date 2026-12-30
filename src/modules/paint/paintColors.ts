import { supabase } from '../../lib/supabase'
import { createLiveData } from '../../services/liveData'
import { getProducts } from '../catalog/products'
import { buildPalettes, type ColorRow } from './palettes'

async function loadColorRows() {
  if (!supabase) return null

  const { data, error } = await supabase
    .from('tonner_catalog_colors')
    .select('name,code,hex,line')
    .eq('is_active', true)
    .order('sort_order')
    .order('name')

  if (error) throw error
  return data.length ? (data as ColorRow[]) : null
}

const loadSavedColors = async () => (await import('../../data/respaldo/colores.json')).default as ColorRow[]

const getColorRows = createLiveData(loadColorRows, loadSavedColors)

export async function getPaintPalettes() {
  const [products, colorRows] = await Promise.all([getProducts(), getColorRows()])
  return buildPalettes(products, colorRows)
}
