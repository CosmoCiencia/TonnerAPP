import { supabase } from '../../lib/supabase'
import { createLiveData } from '../../services/liveData'
import { useLoaded } from '../../services/useLoaded'
import type { Distributor } from './types'

async function loadRemoteStores() {
  if (!supabase) return null

  const { data, error } = await supabase
    .from('tonner_catalog_distributors')
    .select('id,name,city,address,phone,email,lat,lng')
    .eq('is_active', true)
    .order('sort_order')
    .order('name')

  if (error) throw error
  return data.length ? (data as Distributor[]) : null
}

const loadSavedStores = async () => (await import('../../data/respaldo/puntos-de-venta.json')).default as Distributor[]

export const getStores = createLiveData(loadRemoteStores, loadSavedStores)

/** `null` mientras cargan. */
export const useStores = () => useLoaded(getStores)
