import { useState } from 'react'
import Icon from './Icon.jsx'
import TextField from './TextField.jsx'

// TextField for passwords, with an eye button that shows or hides what's typed.
// Takes the same props as TextField; it sets `type` itself.
export default function PasswordField({ id, disabled, ...fieldProps }) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      id={id}
      disabled={disabled}
      {...fieldProps}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          className="grid size-8.5 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink focus-visible:ring-3 focus-visible:ring-accent-soft focus-visible:outline-none disabled:opacity-60"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} />
        </button>
      }
    />
  )
}
