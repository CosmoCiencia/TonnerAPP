const CACHE_MS = 5 * 60 * 1000

/**
 * Lee un dato de la base y lo comparte entre pantallas durante cinco minutos.
 * Si la base no responde, entrega el respaldo guardado en la app y vuelve a intentar la próxima vez.
 */
export function createLiveData<T>(loadRemote: () => Promise<T | null>, loadFallback: () => T | Promise<T>) {
  let request: Promise<T> | null = null
  let requestedAt = 0

  return () => {
    if (request && Date.now() - requestedAt < CACHE_MS) return request

    const nextRequest = loadRemote()
      .catch((error) => {
        console.warn('[Tonner] La base de datos no respondió:', error)
        return null
      })
      .then((data) => {
        if (data !== null) return data
        if (request === nextRequest) request = null
        return loadFallback()
      })

    request = nextRequest
    requestedAt = Date.now()
    return nextRequest
  }
}
