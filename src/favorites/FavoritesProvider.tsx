import { useMemo, useState, type ReactNode } from 'react'

import { tap } from '../services/device'
import { loadFavorites, saveFavorites } from '../services/deviceStorage'
import { FavoritesContext, type FavoritesContextValue } from './favorites.context'

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState(loadFavorites)

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      toggleFavorite(kind, id) {
        tap()
        const ids = new Set(favorites[kind])
        if (!ids.delete(String(id))) ids.add(String(id))

        const nextFavorites = { ...favorites, [kind]: ids }
        saveFavorites(nextFavorites)
        setFavorites(nextFavorites)
      },
      clearFavorites: () => setFavorites({ products: new Set(), stores: new Set() }),
    }),
    [favorites],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
