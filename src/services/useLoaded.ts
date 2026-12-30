import { useEffect, useState } from 'react'

/** Entrega `null` mientras carga y luego el dato. `load` debe ser siempre la misma función. */
export function useLoaded<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)

  useEffect(() => {
    let isMounted = true

    void load().then((nextData) => {
      if (isMounted) setData(nextData)
    })

    return () => {
      isMounted = false
    }
  }, [load])

  return data
}
