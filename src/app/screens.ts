import { lazy } from 'react'

import { getProducts } from '../modules/catalog/products'
import { getStores } from '../modules/distributors/stores'

const loaders = {
  home: () => import('../modules/home/HomeScreen'),
  catalog: () => import('../modules/catalog/CatalogScreen'),
  stores: () => import('../modules/distributors/StoresScreen'),
  favorites: () => import('../favorites/FavoritesScreen'),
  paint: () => import('../modules/paint/PaintScreen'),
  calculator: () => import('../modules/calculator/PaintCalculator'),
  profile: () => import('../modules/profile/ProfileScreen'),
  login: () => import('../modules/auth/LoginScreen'),
  register: () => import('../modules/auth/RegisterScreen'),
  forgotPassword: () => import('../modules/auth/ForgotPasswordScreen'),
  resetPassword: () => import('../modules/auth/ResetPasswordScreen'),
  status: () => import('../modules/auth/StatusScreens'),
}

export const HomeScreen = lazy(loaders.home)
export const CatalogScreen = lazy(loaders.catalog)
export const StoresScreen = lazy(loaders.stores)
export const FavoritesScreen = lazy(loaders.favorites)
export const PaintScreen = lazy(loaders.paint)
export const PaintCalculator = lazy(loaders.calculator)
export const ProfileScreen = lazy(loaders.profile)
export const LoginScreen = lazy(loaders.login)
export const RegisterScreen = lazy(loaders.register)
export const ForgotPasswordScreen = lazy(loaders.forgotPassword)
export const ResetPasswordScreen = lazy(loaders.resetPassword)
export const PendingApprovalScreen = lazy(() =>
  loaders.status().then((module) => ({ default: module.PendingApprovalScreen })),
)
export const AccessDeniedScreen = lazy(() =>
  loaders.status().then((module) => ({ default: module.AccessDeniedScreen })),
)

/** Deja listas las pantallas y los datos mientras se ve la portada. */
export const preloadScreens = () => {
  void Promise.allSettled([...Object.values(loaders).map((load) => load()), getProducts(), getStores()])
}
