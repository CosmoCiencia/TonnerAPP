import { useEffect, useRef } from 'react'

import { getDistributorMapsHref, getDistributorPhoneHref } from './contactLinks'
import { formatDistance } from './distance'
import type { Distributor } from './types'

export default function StoreMapSelection({
  distributor,
  distanceKm,
  onFocus,
  onClose,
}: {
  distributor: Distributor
  distanceKm?: number
  onFocus: () => void
  onClose: () => void
}) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const phoneHref = getDistributorPhoneHref(distributor.phone)
  const mapsHref = getDistributorMapsHref(distributor)

  // La tarjeta sale al pie del mapa: si quedó tapada, la pantalla baja hasta mostrarla.
  useEffect(() => {
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [distributor.id])

  return (
    <div ref={cardRef} className="catalog-map-selected" aria-label={`Acciones para ${distributor.name}`}>
      <button
        className="catalog-map-selected__close"
        type="button"
        aria-label="Cerrar punto seleccionado"
        onClick={onClose}
      >
        ×
      </button>
      <button className="catalog-map-selected__place" type="button" onClick={onFocus}>
        <strong>{distributor.name}</strong>
        <span>
          {[distanceKm === undefined ? '' : `A ${formatDistance(distanceKm)}`, distributor.address, distributor.city]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </button>
      <div className="catalog-map-selected__actions">
        {phoneHref ? (
          <a href={phoneHref} className="catalog-map-selected__action catalog-map-selected__action--call">
            Llamar
          </a>
        ) : null}
        <a
          href={mapsHref}
          target="_blank"
          rel="noreferrer"
          className="catalog-map-selected__action catalog-map-selected__action--route"
        >
          Ruta
        </a>
      </div>
    </div>
  )
}
