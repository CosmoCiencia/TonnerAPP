import { useState } from 'react'

import { TONNER_LINES, type TonnerLineKey } from '../../data/tonnerLines'
import { useAppContent } from '../../services/appContent'
import { ProductGridSkeleton } from './components/CatalogSkeletons'
import ProductCard from './components/ProductCard'
import ProductDetail from './components/ProductDetail'
import { useProducts } from './products'
import { useProductPage } from './useProductPage'

const PAGE_SIZE = 8

export default function CatalogScreen() {
  const products = useProducts()
  const { product: shownProduct, openProduct, closeProduct } = useProductPage(products)
  const { catalog } = useAppContent()
  const [activeLine, setActiveLine] = useState<TonnerLineKey>('arquitectonica')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const banner = catalog.lineBanners[activeLine]
  const isLineBanner = banner.image.startsWith('/line-banners/')
  const lineProducts = products?.filter((product) => product.line === activeLine) ?? []

  return (
    <div className="catalog-app">
      {shownProduct ? (
        <ProductDetail product={shownProduct} onClose={closeProduct} />
      ) : (
        <main className="catalog-home">
          <section
            className={`catalog-hero catalog-hero--${activeLine} ${isLineBanner ? 'catalog-hero--line-banner' : ''}`}
            aria-label={banner.title}
          >
            {isLineBanner ? (
              <img key={activeLine} src={banner.image} alt="" className="catalog-hero__banner" decoding="async" />
            ) : null}
            <div key={`copy-${activeLine}`} className="catalog-hero__copy">
              <span>{banner.eyebrow}</span>
              <h1>{banner.title}</h1>
              <p>{banner.description}</p>
            </div>
            {isLineBanner ? null : <img src={banner.image} alt="" className="catalog-hero__product" decoding="async" />}
            <div className="catalog-hero__dots">
              {TONNER_LINES.map((line) => (
                <span key={line.key} className={activeLine === line.key ? 'is-active' : ''} />
              ))}
            </div>
          </section>

          <nav className="catalog-tabs" aria-label="Líneas">
            {TONNER_LINES.map((line) => (
              <button
                key={line.key}
                type="button"
                className={activeLine === line.key ? 'is-active' : ''}
                onClick={() => {
                  setActiveLine(line.key)
                  setLimit(PAGE_SIZE)
                }}
              >
                {line.label}
              </button>
            ))}
          </nav>

          {products ? null : <ProductGridSkeleton count={6} />}
          <section key={activeLine} className="catalog-grid">
            {lineProducts.slice(0, limit).map((product) => (
              <ProductCard key={product.id} product={product} onOpen={openProduct} />
            ))}
          </section>
          {limit < lineProducts.length ? (
            <button type="button" className="catalog-load-more" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Ver más productos
            </button>
          ) : null}
        </main>
      )}
    </div>
  )
}
