import { RuleKey } from './RuleBadges.jsx'

// One of the editor's WHEN / IF / THEN blocks: key, heading, optional note on the right, body.
export default function RuleBlock({ kind, title, note, children }) {
  const headingId = `rule-block-${kind.toLowerCase()}`
  return (
    <section className="rounded-card border border-border bg-surface" aria-labelledby={headingId}>
      <div className="flex items-center gap-3 border-b border-border px-4.5 py-3.5">
        <RuleKey kind={kind} />
        <h2 id={headingId} className="min-w-0 flex-auto text-sm font-semibold">
          {title}
        </h2>
        {note && <span className="text-caption text-muted">{note}</span>}
      </div>
      <div className="flex flex-col gap-2.5 px-4.5 py-4">{children}</div>
    </section>
  )
}

// The line between two blocks.
export function Connector() {
  return <div className="ml-8.5 h-5 w-0.5 bg-border-strong" aria-hidden="true" />
}
