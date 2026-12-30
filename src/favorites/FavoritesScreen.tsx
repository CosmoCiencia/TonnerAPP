import { ProductGridSkeleton } from '../modules/catalog/components/CatalogSkeletons'
import ProductCard from '../modules/catalog/components/ProductCard'
import ProductDetail from '../modules/catalog/components/ProductDetail'
import { useProducts } from '../modules/catalog/products'
import { useProductPage } from '../modules/catalog/useProductPage'
import StoreCard from '../modules/distributors/StoreCard'
import { useStores } from '../modules/distributors/stores'
import { useFavorites } from './favorites.context'

export default function FavoritesScreen() {
  const { favorites } = useFavorites()
  const products = useProducts()
  const stores = useStores()
  const { product: shownProduct, openProduct, closeProduct } = useProductPage(products)
  const favoriteProducts = products?.filter((product) => favorites.products.has(product.id)) ?? []
  const favoriteStores = stores?.filter((store) => favorites.stores.has(store.id)) ?? []

  const renderFavorites = () => {
    if (!products || !stores) return <ProductGridSkeleton count={2} />

    if (!favoriteProducts.length && !favoriteStores.length) {
      return (
        <section className="catalog-empty-favorites">
          <h2>Sin favoritos</h2>
          <p>Marca productos o puntos de venta con el corazón para consultarlos más rápido desde esta sección.</p>
        </section>
      )
    }

    return (
      <>
        <section className="catalog-favorites-section" aria-label="Productos favoritos">
          <h2>Productos</h2>
          {favoriteProducts.length ? (
            <section className="catalog-grid">
              {favoriteProducts.map((product) => (
                <ProductCard key={product.id} product={product} onOpen={openProduct} />
              ))}
            </section>
          ) : (
            <p className="catalog-favorites-section__empty">No tienes productos favoritos.</p>
          )}
        </section>

        <section className="catalog-favorites-section" aria-label="Puntos de venta favoritos">
          <h2>Puntos de venta</h2>
          {favoriteStores.length ? (
            <section className="catalog-store-list">
              {favoriteStores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </section>
          ) : (
            <p className="catalog-favorites-section__empty">No tienes puntos de venta favoritos.</p>
          )}
        </section>
      </>
    )
  }

  return (
    <div className="catalog-app">
      {shownProduct ? (
        <ProductDetail product={shownProduct} onClose={closeProduct} />
      ) : (
        <main className="catalog-home catalog-home--favorites">
          <h1 className="catalog-section-title">Favoritos</h1>
          {renderFavorites()}
        </main>
      )}
    </div>
  )
}
