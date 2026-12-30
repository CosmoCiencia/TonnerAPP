import { getDistributorMapsHref, getDistributorPhoneHref } from './contactLinks'
import type { Distributor } from './types'

export default function StoreMapSelection({
  distributor,
  onFocus,
  onClose,
}: {
  distributor: Distributor
  onFocus: () => void
  onClose: () => void
}) {
  const phoneHref = getDistributorPhoneHref(distributor.phone)
  const mapsHref = getDistributorMapsHref(distributor)

  return (
    <div className="catalog-map-selected" aria-label={`Acciones para ${distributor.name}`}>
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
