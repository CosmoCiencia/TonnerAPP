const CACHE_MS = 5 * 60 * 1000
const WAIT_MS = 5000

/**
 * Lee un dato de la base y lo comparte entre pantallas durante cinco minutos.
 * Si la base falla o se demora más de cinco segundos (señal mala), entrega el respaldo guardado en la app
 * y vuelve a intentar la próxima vez.
 */
export function createLiveData<T>(
  loadRemote: () => Promise<T | null>,
  loadFallback: () => T | Promise<T>,
  waitMs = WAIT_MS,
) {
  let request: Promise<T> | null = null
  let requestedAt = 0

  return () => {
    if (request && Date.now() - requestedAt < CACHE_MS) return request

    let timer: ReturnType<typeof setTimeout> | undefined
    const tooLate = new Promise<null>((resolve) => {
      timer = setTimeout(() => {
        console.warn('[Tonner] La base de datos se demoró: se usa el respaldo.')
        resolve(null)
      }, waitMs)
    })
    const remote = loadRemote().catch((error) => {
      console.warn('[Tonner] La base de datos no respondió:', error)
      return null
    })

    const nextRequest = Promise.race([remote, tooLate]).then((data) => {
      clearTimeout(timer)
      if (data !== null) return data
      if (request === nextRequest) request = null
      return loadFallback()
    })

    request = nextRequest
    requestedAt = Date.now()
    return nextRequest
  }
}
