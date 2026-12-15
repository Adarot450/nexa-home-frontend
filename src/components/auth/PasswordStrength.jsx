// Four-segment strength meter shown under the Register password field.
// `strength` comes from getPasswordStrength (src/lib/passwordStrength.js).

const TONE_CLASS = {
  fault: 'bg-fault',
  energy: 'bg-energy',
  online: 'bg-online',
}

export default function PasswordStrength({ id, strength }) {
  return (
    <>
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1 flex-1 rounded-xs ${i < strength.score ? TONE_CLASS[strength.tone] : 'bg-surface-3'}`}
          />
        ))}
      </div>
      <p id={id} className="text-xs text-muted">
        {strength.hint}
      </p>
    </>
  )
}
