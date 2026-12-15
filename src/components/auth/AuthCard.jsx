import { useId } from 'react'

// The card each auth page renders inside AuthLayout: a heading, a subtitle,
// the form (children) and a footer line.
export default function AuthCard({ title, subtitle, footer, children }) {
  const headingId = useId()

  return (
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
  )
}
