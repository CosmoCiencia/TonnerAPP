import { useEffect, useRef, useState } from 'react'

import { StoreListSkeleton } from '../catalog/components/CatalogSkeletons'
import StoreCard from './StoreCard'
import type { Distributor } from './types'

const PAGE_SIZE = 12

type StoreListProps = {
  stores: Distributor[] | null
  /** Kilómetros hasta cada punto, cuando se sabe dónde está la persona. */
  distances: Map<Distributor['id'], number>
}

export default function StoreList({ stores, distances }: StoreListProps) {
  const [limit, setLimit] = useState(PAGE_SIZE)
  const endRef = useRef<HTMLDivElement | null>(null)
  const hasMore = limit < (stores?.length ?? 0)

  // La lista crece a medida que se baja, para que abra sin trabarse.
  useEffect(() => {
    if (!endRef.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setLimit((current) => current + PAGE_SIZE)
      },
      { rootMargin: '900px' },
    )
    observer.observe(endRef.current)

    return () => observer.disconnect()
  }, [hasMore, limit])

  return (
    <section className="catalog-store-list" aria-label="Lista de puntos de venta">
      {!stores ? (
        <StoreListSkeleton />
      ) : stores.length ? (
        <>
          {stores.slice(0, limit).map((store) => (
            <StoreCard key={store.id} store={store} distanceKm={distances.get(store.id)} />
          ))}
          {hasMore ? <div ref={endRef} className="catalog-store-list__more" /> : null}
        </>
      ) : (
        <section className="catalog-store-empty">
          <h2>Sin resultados</h2>
          <p>Prueba con otra ciudad, barrio o dirección.</p>
        </section>
      )}
    </section>
  )
}
