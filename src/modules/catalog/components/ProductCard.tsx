import { useState } from 'react'
import { Heart } from 'lucide-react'

import { useFavorites } from '../../../favorites/favorites.context'
import type { Product } from '../types'

const PREVIEW_COLORS = 3

export default function ProductCard({ product, onOpen }: { product: Product; onOpen: (product: Product) => void }) {
  const { favorites, toggleFavorite } = useFavorites()
  const [imageReady, setImageReady] = useState(false)
  const isFavorite = favorites.products.has(product.id)
  const previewColors = product.colors.filter((color) => color.hex).slice(0, PREVIEW_COLORS)

  return (
    <article className="catalog-product-card" onClick={() => onOpen(product)}>
      <div className="catalog-product-card__image">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className={imageReady ? 'is-ready' : ''}
            loading="lazy"
            decoding="async"
            onLoad={() => setImageReady(true)}
            onError={() => setImageReady(true)}
          />
        ) : null}
      </div>

      <div className="catalog-product-card__body">
        <div>
          <h2>{product.name}</h2>
          <span>{product.segment || product.presentations[0] || ''}</span>
        </div>

        <button
          type="button"
          className={isFavorite ? 'is-active' : ''}
          aria-label="Favorito"
          aria-pressed={isFavorite}
          onClick={(event) => {
            event.stopPropagation()
            toggleFavorite('products', product.id)
          }}
        >
          <Heart />
        </button>
      </div>

      <div className="catalog-product-card__pills" aria-label="Colores disponibles">
        {previewColors.length ? (
          previewColors.map((color) => (
            <span
              key={`${color.code}-${color.name}`}
              title={[color.code, color.name].filter(Boolean).join(' · ')}
              style={{ backgroundColor: color.hex }}
            />
          ))
        ) : (
          <span className="catalog-product-card__pills-empty">Sin colores</span>
        )}
      </div>

      <button type="button" className="catalog-product-card__cta">
        Ver producto
      </button>
    </article>
  )
}
