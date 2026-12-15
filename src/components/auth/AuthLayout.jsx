import { useId } from 'react'
import AuthHero from './AuthHero.jsx'

// Full-page shell for the auth screens: brand hero beside a centred card with a
// heading, a subtitle, the form (children) and a footer line.
export default function AuthLayout({ title, subtitle, footer, children }) {
  const headingId = useId()

  return (
    <div className="flex min-h-screen flex-wrap bg-bg">
      <AuthHero />

      <main className="flex flex-[999_1_560px] items-center justify-center px-10 py-18">
        <section
          aria-labelledby={headingId}
          className="flex w-105 max-w-full flex-col gap-5 rounded-2xl border border-border bg-surface p-8 shadow-e2"
        >
          <div className="flex flex-col gap-1.5">
            <h1 id={headingId} className="text-xl leading-tight font-semibold tracking-[-0.015em]">
              {title}
            </h1>
            <p className="text-small text-muted">{subtitle}</p>
          </div>

          {children}

          <p className="text-center text-small text-muted">{footer}</p>
        </section>
      </main>
    </div>
  )
}
