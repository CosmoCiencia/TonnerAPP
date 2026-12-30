export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <div className="catalog-grid catalog-skeleton" role="status" aria-label="Cargando productos">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="catalog-skeleton__card">
          <span className="catalog-skeleton__image" />
          <span className="catalog-skeleton__line" />
          <span className="catalog-skeleton__line is-short" />
        </div>
      ))}
    </div>
  )
}

export function StoreListSkeleton() {
  return (
    <div className="catalog-skeleton catalog-skeleton--stores" role="status" aria-label="Cargando puntos de venta">
      {Array.from({ length: 4 }, (_, index) => (
        <span key={index} className="catalog-skeleton__store" />
      ))}
    </div>
  )
}
