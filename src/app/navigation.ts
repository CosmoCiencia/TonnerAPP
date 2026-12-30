export const navItems = [
  { label: 'Inicio', icon: '/icons/INICIO.png', to: '/' },
  { label: 'Portafolio', icon: '/icons/TRABAJO.png', to: '/catalog' },
  { label: 'Favoritos', icon: '/icons/FAVORITOS.png', to: '/favorites' },
  { label: 'Calculadora', icon: '/icons/CALCULADORA.png', to: '/calculator' },
  { label: 'Perfil', icon: '/icons/PERFIL.png', to: '/profile' },
]

// Orden de las pantallas: define hacia qué lado se deslizan al cambiar.
const screenOrder = ['/', '/catalog', '/stores', '/paint', '/favorites', '/calculator', '/profile']

export const getScreenOrder = (pathname: string) => {
  const order = screenOrder.indexOf(pathname)
  return order < 0 ? screenOrder.length : order
}

const accountPaths = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/pending-approval',
  '/access-denied',
]

/** Las pantallas de cuenta no llevan la barra de abajo. */
export const isAccountPath = (pathname: string) => accountPaths.some((path) => pathname.startsWith(path))
