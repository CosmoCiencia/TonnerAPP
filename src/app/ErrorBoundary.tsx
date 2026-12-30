import { Component, type ErrorInfo, type ReactNode } from 'react'

/** Si una pantalla falla, muestra una salida en vez de dejar la app en blanco. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Tonner] Falló una pantalla:', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="tonner-error" role="alert">
        <h1>Algo falló</h1>
        <p>Esta pantalla no se pudo abrir. Revisa tu internet y vuelve a cargar.</p>
        <button type="button" onClick={() => window.location.assign('/')}>
          Volver a cargar
        </button>
      </main>
    )
  }
}
