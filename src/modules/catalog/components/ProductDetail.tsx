import { createElement, useRef } from 'react'
import { Calculator, ChevronLeft, ChevronRight, Download, Heart, MapPin, Share2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { getShareUrl } from '../../../app/appLinks'
import { useFavorites } from '../../../favorites/favorites.context'
import { shareText } from '../../../services/device'
import { isVinyl } from '../../calculator/vinyls'
import { getFeatureIcon } from '../featureIcons'
import { useProducts } from '../products'
import { getRelatedProducts } from '../related'
import type { Product } from '../types'

const FEATURE_STEP = 184
const getProductPath = (id: string) => `/catalog?producto=${encodeURIComponent(id)}`

export default function ProductDetail({ product, onClose }: { product: Product; onClose: () => void }) {
  const navigate = useNavigate()
  const { favorites, toggleFavorite } = useFavorites()
  const products = useProducts()
  const featuresRef = useRef<HTMLDivElement | null>(null)
  const isFavorite = favorites.products.has(product.id)
  const related = getRelatedProducts(product, products ?? [])

  const scrollFeatures = (direction: -1 | 1) =>
    featuresRef.current?.scrollBy({ left: direction * FEATURE_STEP, behavior: 'smooth' })

  const share = () => {
    const summary = product.description.split('. ')[0].replace(/\.$/, '')

    return shareText({
      title: product.name,
      text: [`${product.name}, de Pinturas Tonner.`, summary ? `${summary}.` : ''].filter(Boolean).join(' '),
      url: getShareUrl(getProductPath(product.id)),
    })
  }

  const openRelated = (id: string) => {
    navigate(getProductPath(id))
    window.scrollTo(0, 0)
  }

  return (
    <main className="catalog-detail">
      <section className="catalog-detail__hero">
        <button type="button" onClick={onClose} aria-label="Volver">
          <ChevronLeft />
        </button>
        {product.image_url ? (
          <img key={product.id} src={product.image_url} alt={product.name} decoding="async" />
        ) : null}
      </section>

      <section key={product.id} className="catalog-detail__body">
        <div className="catalog-detail__heading">
          <h1>{product.name}</h1>
          <button type="button" className="catalog-detail__round" aria-label="Compartir producto" onClick={share}>
            <Share2 />
          </button>
          <button
            type="button"
            className={`catalog-detail__round catalog-detail__favorite ${isFavorite ? 'is-active' : ''}`}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
            aria-pressed={isFavorite}
            onClick={() => toggleFavorite('products', product.id)}
          >
            <Heart />
          </button>
        </div>
        <p>{product.description}</p>

        <div className="catalog-detail__actions">
          <button type="button" onClick={() => navigate('/stores')}>
            <MapPin aria-hidden="true" />
            Dónde comprarlo
          </button>
          {isVinyl(product) ? (
            <button
              type="button"
              className="is-secondary"
              onClick={() => navigate(`/calculator?vinilo=${encodeURIComponent(product.id)}`)}
            >
              <Calculator aria-hidden="true" />
              Cuánto necesito
            </button>
          ) : null}
        </div>

        {product.uses.length ? (
          <>
            <h2>Usos recomendados</h2>
            <ul className="catalog-detail__uses">
              {product.uses.map((use) => (
                <li key={use}>{use}</li>
              ))}
            </ul>
          </>
        ) : null}

        {product.presentations.length ? (
          <>
            <h2>Presentaciones</h2>
            <div className="catalog-detail__presentations">
              {product.presentations.map((presentation) => (
                <span key={presentation}>{presentation.replace('2.5', '2,5')}</span>
              ))}
            </div>
          </>
        ) : null}

        {product.characteristics.length ? (
          <>
            <h2>Características</h2>
            <div className="catalog-detail__features">
              <button
                type="button"
                className="catalog-detail__chevron"
                aria-label="Ver características anteriores"
                onClick={() => scrollFeatures(-1)}
              >
                <ChevronLeft />
              </button>
              <div ref={featuresRef} className="catalog-detail__features-list">
                {product.characteristics.map((characteristic) => (
                  <div key={characteristic} className="catalog-detail__feature">
                    <span>{createElement(getFeatureIcon(characteristic))}</span>
                    <small>{characteristic}</small>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="catalog-detail__chevron"
                aria-label="Ver más características"
                onClick={() => scrollFeatures(1)}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        ) : null}

        <h2>Colores{product.colors.length > 1 ? ` (${product.colors.length})` : ''}</h2>
        {product.colors.length ? (
          <ul className="catalog-detail__colors">
            {product.colors.map((tone, index) => (
              <li key={`${tone.code || tone.name}-${index}`}>
                <span style={{ backgroundColor: tone.hex || '#f8fafc' }} />
                {tone.code ? <strong>{tone.code}</strong> : null}
                {tone.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="catalog-detail__empty">Este producto no tiene colores registrados.</p>
        )}

        {product.datasheet_url ? (
          <a className="catalog-detail__datasheet" href={product.datasheet_url} target="_blank" rel="noreferrer">
            <Download />
            <span>Descargar ficha técnica</span>
          </a>
        ) : (
          <button className="catalog-detail__datasheet is-disabled" type="button" disabled>
            <Download />
            <span>Ficha técnica pendiente</span>
          </button>
        )}

        {related.length ? (
          <>
            <h2>También te puede servir</h2>
            <div className="catalog-detail__related">
              {related.map((item) => (
                <button key={item.id} type="button" onClick={() => openRelated(item.id)}>
                  {item.image_url ? <img src={item.image_url} alt="" loading="lazy" decoding="async" /> : null}
                  <strong>{item.name}</strong>
                  <small>{item.segment ?? ''}</small>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </section>
    </main>
  )
}
