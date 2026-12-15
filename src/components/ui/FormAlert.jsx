// Form-level error box (role=alert). Renders nothing when empty.
export default function FormAlert({ children }) {
  if (!children) return null
  return (
    <div
      role="alert"
      className="rounded-xl border border-fault/30 bg-fault-soft px-4 py-3 text-control font-medium text-fault"
    >
      {children}
    </div>
  )
}
