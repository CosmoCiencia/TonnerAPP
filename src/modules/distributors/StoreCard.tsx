import { Heart, Mail, MapPin, Navigation, Phone } from 'lucide-react'

import { useFavorites } from '../../favorites/favorites.context'
import { getDistributorMapsHref, getDistributorPhoneHref } from './contactLinks'
import { formatDistance } from './distance'
import type { Distributor } from './types'

export default function StoreCard({ store, distanceKm }: { store: Distributor; distanceKm?: number }) {
  const { favorites, toggleFavorite } = useFavorites()
  const isFavorite = favorites.stores.has(store.id)
  const phoneHref = getDistributorPhoneHref(store.phone)

  return (
    <article className="catalog-store-card">
      <div className="catalog-store-card__media" aria-hidden="true">
        <MapPin />
        <span>{store.city.slice(0, 3)}</span>
        {distanceKm === undefined ? null : <small>{formatDistance(distanceKm)}</small>}
      </div>
      <div className="catalog-store-card__content">
        <div className="catalog-store-card__text">
          <div className="catalog-store-card__heading">
            <h2>{store.name}</h2>
            <button
              type="button"
              className={`catalog-store-card__favorite ${isFavorite ? 'is-active' : ''}`}
              aria-label={isFavorite ? 'Quitar punto de venta de favoritos' : 'Agregar punto de venta a favoritos'}
              aria-pressed={isFavorite}
              onClick={() => toggleFavorite('stores', store.id)}
            >
              <Heart />
            </button>
          </div>
          <p>
            <MapPin />
            <span>
              {store.address} · {store.city}
            </span>
          </p>
          {store.email ? (
            <p>
              <Mail />
              <span>{store.email}</span>
            </p>
          ) : null}
          {phoneHref ? (
            <p>
              <Phone />
              <span>{store.phone}</span>
            </p>
          ) : null}
        </div>

        <div className="catalog-store-card__actions" aria-label={`Contactar a ${store.name}`}>
          {phoneHref ? (
            <a href={phoneHref}>
              <Phone />
              <span>Llamar</span>
            </a>
          ) : null}
          {store.email ? (
            <a href={`mailto:${store.email}`}>
              <Mail />
              <span>Correo</span>
            </a>
          ) : null}
          <a href={getDistributorMapsHref(store)} target="_blank" rel="noreferrer">
            <Navigation />
            <span>Ruta</span>
          </a>
        </div>
      </div>
    </article>
  )
}
