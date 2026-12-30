import { useMemo, useState } from 'react'

import { getDistributorCoordinates } from './coordinates'
import StoreList from './StoreList'
import StoreSearchPanel from './StoreSearchPanel'
import StoresMap from './StoresMap'
import { filterStores, getStoreCities, suggestCities } from './storeSearch'
import { useStores } from './stores'
import type { Distributor } from './types'

const noStores: Distributor[] = []

export default function StoresScreen() {
  const stores = useStores()
  const [mode, setMode] = useState<'map' | 'list'>('map')
  const [searchText, setSearchText] = useState('')
  const [isCityPicked, setIsCityPicked] = useState(false)
  const cities = useMemo(() => getStoreCities(stores ?? noStores), [stores])
  const foundStores = useMemo(() => filterStores(stores ?? noStores, searchText), [stores, searchText])
  const locatedCount = foundStores.filter(getDistributorCoordinates).length

  const search = (text: string, pickedCity = false) => {
    setSearchText(text)
    setIsCityPicked(pickedCity)
  }

  return (
    <div className="catalog-app">
      <main className="catalog-stores">
        <StoreSearchPanel
          text={searchText}
          suggestions={isCityPicked ? [] : suggestCities(cities, searchText)}
          foundCount={stores && searchText.trim() ? foundStores.length : null}
          outsideMapCount={mode === 'map' ? foundStores.length - locatedCount : 0}
          onChange={search}
          onPickCity={(city) => search(city.label, true)}
        />

        <nav className="catalog-stores__tabs" aria-label="Vista de puntos de venta">
          <button type="button" className={mode === 'map' ? 'is-active' : ''} onClick={() => setMode('map')}>
            Mapa
          </button>
          <button type="button" className={mode === 'list' ? 'is-active' : ''} onClick={() => setMode('list')}>
            Lista
          </button>
        </nav>

        {mode === 'list' ? (
          <StoreList stores={stores && foundStores} />
        ) : (
          <section className="catalog-map-view" aria-label="Mapa de puntos de venta">
            <StoresMap distributors={foundStores} />
            {!stores || locatedCount ? null : foundStores.length ? (
              <div className="catalog-map-empty">
                <strong>Ubicaciones pendientes</strong>
                <span>Estos puntos siguen disponibles en Lista. Usa Ruta para buscarlos por dirección.</span>
              </div>
            ) : (
              <div className="catalog-map-empty">
                <strong>Sin resultados</strong>
                <span>Prueba con otra ciudad o revisa la escritura.</span>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}
