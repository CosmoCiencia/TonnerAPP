/** A dónde vuelve la persona después de entrar: la pantalla que intentó abrir, o el inicio. */
export function getRedirectPath(state: unknown) {
  const from = (state as { from?: { pathname?: string; search?: string } } | null)?.from
  return from?.pathname ? `${from.pathname}${from.search ?? ''}` : '/'
}
