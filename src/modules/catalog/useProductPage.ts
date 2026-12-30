import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import type { Product } from './types'

/**
 * La ficha abierta vive en la dirección: el botón atrás del celular la cierra sin sacar a la persona
 * de la pantalla, y al volver queda en el mismo punto donde iba.
 */
export function useProductPage(products: Product[] | null) {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const savedScroll = useRef(0)
  const productId = searchParams.get('producto')
  const product = products?.find((item) => item.id === productId)
  const isOpen = Boolean(product)

  useLayoutEffect(() => {
    window.scrollTo(0, isOpen ? 0 : savedScroll.current)
  }, [isOpen])

  return {
    product,
    openProduct({ id }: Product) {
      savedScroll.current = window.scrollY
      navigate({ search: `?producto=${encodeURIComponent(id)}` })
    },
    closeProduct() {
      if (location.key === 'default') navigate(location.pathname, { replace: true })
      else navigate(-1)
    },
  }
}
