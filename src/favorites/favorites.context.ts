import { createContext, useContext } from 'react'

import type { Favorites } from '../services/deviceStorage'

export type FavoritesContextValue = {
  favorites: Favorites
  toggleFavorite: (kind: keyof Favorites, id: string | number) => void
  clearFavorites: () => void
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function useFavorites() {
  const value = useContext(FavoritesContext)

  if (!value) {
    throw new Error('useFavorites debe usarse dentro de FavoritesProvider')
  }

  return value
}
