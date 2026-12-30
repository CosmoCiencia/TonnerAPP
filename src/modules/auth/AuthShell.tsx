import type { ReactNode } from 'react'

export function AuthShell({
  children,
  eyebrow,
  title,
  description,
  showHeaderLogo = true,
}: {
  children: ReactNode
  eyebrow: string
  title: string
  description: string
  showHeaderLogo?: boolean
}) {
  return (
    <main className="auth-screen">
      <section className="auth-device">
        <header className="auth-header">
          {showHeaderLogo ? <img src="/brand/logo.webp" alt="Pinturas Tonner" decoding="async" /> : null}
          <span>{eyebrow}</span>
          <h1>{title}</h1>
          {description ? <p>{description}</p> : null}
        </header>
        {children}
        <div className="auth-mascot" aria-hidden="true">
          <img src="/hub/camaleon-asomado.webp" alt="" width="730" height="428" decoding="async" />
        </div>
      </section>
    </main>
  )
}
