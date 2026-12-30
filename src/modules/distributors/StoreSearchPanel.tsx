import { MapPin } from 'lucide-react'

import type { StoreCity } from './storeSearch'

type StoreSearchPanelProps = {
  text: string
  suggestions: StoreCity[]
  /** `null` cuando no hay nada escrito o los puntos todavía cargan. */
  foundCount: number | null
  outsideMapCount: number
  onChange: (text: string) => void
  onPickCity: (city: StoreCity) => void
}

export default function StoreSearchPanel({
  text,
  suggestions,
  foundCount,
  outsideMapCount,
  onChange,
  onPickCity,
}: StoreSearchPanelProps) {
  return (
    <section className="catalog-store-search" aria-label="Buscar puntos de venta por ubicación">
      <label htmlFor="catalog-store-location">Puntos de venta</label>
      <div className="catalog-store-search__field">
        <MapPin />
        <input
          id="catalog-store-location"
          type="search"
          value={text}
          placeholder="Ciudad, barrio o dirección"
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
        />
        {text ? (
          <button
            type="button"
            className="catalog-store-search__clear"
            aria-label="Limpiar ubicación"
            onClick={() => onChange('')}
          >
            ×
          </button>
        ) : null}
      </div>
      {suggestions.length ? (
        <div className="catalog-store-search__suggestions" aria-label="Ciudades disponibles">
          {suggestions.map((city) => (
            <button key={city.key} type="button" onClick={() => onPickCity(city)}>
              <span>{city.label}</span>
              <small>
                {city.count} {city.count === 1 ? 'punto' : 'puntos'}
              </small>
            </button>
          ))}
        </div>
      ) : null}
      {foundCount === null ? null : (
        <p role="status">
          {foundCount === 0
            ? 'No encontramos puntos de venta para esa ubicación.'
            : foundCount === 1
              ? '1 punto de venta encontrado.'
              : `${foundCount} puntos de venta encontrados.`}
        </p>
      )}
      {outsideMapCount ? (
        <p>
          {outsideMapCount === 1
            ? 'En la lista hay 1 más que no está en el mapa.'
            : `En la lista hay ${outsideMapCount} más que no están en el mapa.`}
        </p>
      ) : null}
    </section>
  )
}
