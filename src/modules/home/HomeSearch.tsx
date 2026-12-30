import { useMemo } from 'react'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { getLineLabel } from '../../data/tonnerLines'
import { searchProducts } from '../catalog/productSearch'
import { useProducts } from '../catalog/products'

export default function HomeSearch({ text, onChange }: { text: string; onChange: (text: string) => void }) {
  const navigate = useNavigate()
  const products = useProducts()
  const results = useMemo(() => searchProducts(products ?? [], text), [products, text])

  return (
    <>
      <label className="home-search">
        <Search aria-hidden="true" />
        <input
          type="search"
          placeholder="Busca un producto"
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>

      {text.trim().length >= 2 ? (
        <section className="home-search-results" aria-label="Resultados de productos">
          {results.map((product) => (
            <button
              key={product.id}
              type="button"
              className="home-search-result"
              onClick={() => navigate(`/catalog?producto=${encodeURIComponent(product.id)}`)}
            >
              <img src={product.image_url ?? '/hub/portafolio.webp'} alt="" decoding="async" />
              <span>
                <strong>{product.name}</strong>
                <small>{[getLineLabel(product.line), product.segment].filter(Boolean).join(' · ')}</small>
              </span>
            </button>
          ))}
          {products && !results.length ? (
            <div className="home-search-empty">
              <strong>Sin resultados</strong>
              <span>Prueba con el nombre del producto, línea o uso.</span>
            </div>
          ) : null}
        </section>
      ) : null}
    </>
  )
}
