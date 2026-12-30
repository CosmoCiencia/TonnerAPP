import { useEffect, useMemo, useState } from 'react'

import { getPosition, hasLocationPermission, tap, type Position } from '../../services/device'
import { getDistributorCoordinates } from './coordinates'
import { formatDistance, getStoreDistances, sortByDistance } from './distance'
import StoreList from './StoreList'
import StoreSearchPanel from './StoreSearchPanel'
import StoresMap from './StoresMap'
import { filterStores, getStoreCities, suggestCities } from './storeSearch'
import { useStores } from './stores'
import type { Distributor } from './types'

const noStores: Distributor[] = []
const noDistances = new Map<Distributor['id'], number>()
// Lo que se espera la ubicación al abrir antes de dejar la lista como está.
const AUTO_NEARBY_MS = 3000

type Nearby = { state: 'off' | 'locating' } | { state: 'on'; position: Position } | { state: 'error'; message: string }

export default function StoresScreen() {
  const stores = useStores()
  const [mode, setMode] = useState<'map' | 'list'>('map')
  const [searchText, setSearchText] = useState('')
  const [isCityPicked, setIsCityPicked] = useState(false)
  const [nearby, setNearby] = useState<Nearby>({ state: 'off' })
  const position = nearby.state === 'on' ? nearby.position : null
  const cities = useMemo(() => getStoreCities(stores ?? noStores), [stores])
  const distances = useMemo(
    () => (position ? getStoreDistances(stores ?? noStores, position) : noDistances),
    [stores, position],
  )
  const foundStores = useMemo(() => {
    const found = filterStores(stores ?? noStores, searchText)
    return position ? sortByDistance(found, distances) : found
  }, [stores, searchText, position, distances])
  const locatedCount = foundStores.filter(getDistributorCoordinates).length
  const nearestKm = position && foundStores.length ? distances.get(foundStores[0].id) : undefined

  const locate = () =>
    getPosition().then(
      (found) => setNearby({ state: 'on', position: found }),
      (error: Error) => setNearby({ state: 'error', message: error.message }),
    )

  // Si la persona ya había dado permiso, los más cercanos salen de una. Si la ubicación llega tarde ya no se usa:
  // la persona está mirando la lista y no se le debe mover.
  useEffect(() => {
    let isMounted = true
    const startedAt = Date.now()

    void hasLocationPermission().then((allowed) => {
      if (!allowed || !isMounted) return
      void getPosition().then(
        (found) => {
          if (!isMounted || Date.now() - startedAt > AUTO_NEARBY_MS) return
          setNearby((current) => (current.state === 'off' ? { state: 'on', position: found } : current))
        },
        () => {},
      )
    })

    return () => {
      isMounted = false
    }
  }, [])

  const toggleNearby = () => {
    tap()
    if (nearby.state === 'on') return setNearby({ state: 'off' })

    setNearby({ state: 'locating' })
    void locate()
  }

  const search = (text: string, pickedCity = false) => {
    setSearchText(text)
    setIsCityPicked(pickedCity)
  }

  const changeMode = (nextMode: typeof mode) => {
    tap()
    setMode(nextMode)
  }

  return (
    <div className="catalog-app">
      <main className="catalog-stores">
        <StoreSearchPanel
          text={searchText}
          suggestions={isCityPicked ? [] : suggestCities(cities, searchText)}
          foundCount={stores && searchText.trim() ? foundStores.length : null}
          outsideMapCount={mode === 'map' ? foundStores.length - locatedCount : 0}
          nearby={nearby.state}
          nearbyNote={
            nearby.state === 'error'
              ? nearby.message
              : nearestKm === undefined
                ? ''
                : `el primero a ${formatDistance(nearestKm)}`
          }
          onChange={search}
          onPickCity={(city) => search(city.label, true)}
          onToggleNearby={toggleNearby}
        />

        <nav className="catalog-stores__tabs" aria-label="Vista de puntos de venta">
          <button type="button" className={mode === 'map' ? 'is-active' : ''} onClick={() => changeMode('map')}>
            Mapa
          </button>
          <button type="button" className={mode === 'list' ? 'is-active' : ''} onClick={() => changeMode('list')}>
            Lista
          </button>
        </nav>

        {mode === 'list' ? (
          <StoreList stores={stores && foundStores} distances={distances} />
        ) : (
          <section className="catalog-map-view" aria-label="Mapa de puntos de venta">
            <StoresMap distributors={foundStores} me={searchText.trim() ? null : position} distances={distances} />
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
