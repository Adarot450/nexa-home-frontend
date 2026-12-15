import { useState } from 'react'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'

// Danger zone (design: Household › Danger zone): delete the household, for every member, after
// typing its name to confirm. `deviceCount` is from the loaded device tree.

export default function DangerZone({ name, deviceCount, busy, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [typed, setTyped] = useState('')
  const devices = `${deviceCount} ${deviceCount === 1 ? 'device' : 'devices'}`

  return (
    <section className="rounded-card border border-fault/40 bg-surface shadow-e1" aria-labelledby="danger-heading">
      <div className="border-b border-border px-5 py-4">
        <h2 id="danger-heading" className="text-base font-[650] text-fault">
          Danger zone
        </h2>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <p className="text-small">
          Deleting removes {devices}, every room, scene, rule and alert, and all history for every member. This
          can’t be undone.
        </p>
        {confirming ? (
          <div className="flex flex-col gap-2.5" role="group" aria-label="Confirm delete">
            <label htmlFor="delete-confirm" className="text-small font-semibold text-ink-2">
              Type <b>{name}</b> to confirm
            </label>
            <input
              id="delete-confirm"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              autoComplete="off"
              className="h-10 w-full rounded-input border border-border-strong bg-surface px-3 text-control text-ink focus:border-fault focus:ring-3 focus:ring-fault-soft focus:outline-none"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass({ variant: 'ghost', size: 'sm' })}
                onClick={() => {
                  setConfirming(false)
                  setTyped('')
                }}
              >
                Keep household
              </button>
              <button
                type="button"
                className={buttonClass({ variant: 'dangerSolid', size: 'sm' })}
                disabled={busy || typed.trim() !== name}
                onClick={onDelete}
              >
                Delete for everyone
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={`${buttonClass({ variant: 'danger' })} self-start`}
            onClick={() => setConfirming(true)}
          >
            <Icon name="trash" size={16} />
            Delete household
          </button>
        )}
      </div>
    </section>
  )
}
