import { useState } from 'react'
import { simulatableMetrics } from '../../lib/devices.js'
import { toFieldErrors } from '../../schemas/api.js'
import { SIMULATED_METRICS, faultFormSchema, simulateReadingFormSchema } from '../../schemas/devices.js'
import Icon from '../ui/Icon.jsx'
import { CARD, buttonClass } from '../ui/styles.js'

// Device detail › Demo tools (owners and members): simulate a reading, force a fault, take
// the device offline and bring it back. They go through the backend like real events, so
// rules, alerts and every open dashboard react. Each `on…` handler runs one action.

const UNIT = { temperature: '°C', humidity: '%', motion: '1 / 0', battery: '%' }

const INPUT =
  'h-8 rounded-lg border bg-surface px-2.5 text-small text-ink placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent-soft focus:outline-none'
const inputTone = (error) => (error ? 'border-fault' : 'border-border-strong')

function FieldError({ id, children }) {
  if (!children) return null
  return (
    <span id={id} className="text-caption text-fault">
      {children}
    </span>
  )
}

function SimulateReading({ metrics, busy, onSimulate }) {
  const [form, setForm] = useState({ metric: metrics[0], value: '' })
  const [errors, setErrors] = useState({})
  // The device's metrics can change (e.g. a new reading key); fall back to the first.
  const metric = metrics.includes(form.metric) ? form.metric : metrics[0]

  function submit(event) {
    event.preventDefault()
    const result = simulateReadingFormSchema.safeParse({ ...form, metric })
    if (!result.success) return setErrors(toFieldErrors(result.error))
    setErrors({})
    onSimulate(result.data.metric, result.data.value)
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-2">
      <span className="text-small font-semibold text-ink-2">Simulate a reading</span>
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Metric"
          value={metric}
          onChange={(e) => setForm((f) => ({ ...f, metric: e.target.value }))}
          className={`${INPUT} ${inputTone(false)} w-34 cursor-pointer`}
        >
          {metrics.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <input
          aria-label={`Value (${UNIT[metric]})`}
          inputMode="decimal"
          placeholder={UNIT[metric]}
          value={form.value}
          aria-invalid={Boolean(errors.value)}
          aria-describedby={errors.value ? 'reading-error' : undefined}
          onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
          className={`${INPUT} ${inputTone(errors.value)} w-24`}
        />
        <button type="submit" className={buttonClass({ variant: 'primary', size: 'sm' })} disabled={busy}>
          Send
        </button>
      </div>
      <FieldError id="reading-error">{errors.value}</FieldError>
    </form>
  )
}

function ForceFault({ busy, onFault }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState(null)

  function submit(event) {
    event.preventDefault()
    const result = faultFormSchema.safeParse({ reason })
    if (!result.success) return setError(toFieldErrors(result.error).reason)
    setError(null)
    onFault(result.data.reason)
    setReason('')
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor="fault-reason" className="text-small font-semibold text-ink-2">
        Force fault
      </label>
      <div className="flex gap-2">
        <input
          id="fault-reason"
          placeholder="Reason, e.g. compressor not responding"
          value={reason}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'fault-error' : undefined}
          onChange={(e) => setReason(e.target.value)}
          className={`${INPUT} ${inputTone(error)} min-w-0 flex-1`}
        />
        <button type="submit" className={buttonClass({ variant: 'danger', size: 'sm' })} disabled={busy}>
          Force
        </button>
      </div>
      <FieldError id="fault-error">{error}</FieldError>
    </form>
  )
}

export default function DemoTools({ device, busy, onSimulate, onFault, onOffline, onReconnect }) {
  const metrics = simulatableMetrics(device, SIMULATED_METRICS)
  const offline = device.status === 'OFFLINE'
  const canReconnect = offline || device.status === 'FAULT'
  return (
    <section className={`${CARD} border-dashed`} aria-labelledby="demo-title">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <Icon name="flask" size={16} className="text-muted" />
          <h2 id="demo-title" className="text-sm font-semibold">
            Demo tools
          </h2>
        </div>
        <span className="text-caption text-muted">Owners and members</span>
      </div>
      <div className="flex flex-col gap-4.5 p-5">
        {metrics.length > 0 && <SimulateReading metrics={metrics} busy={busy} onSimulate={onSimulate} />}
        <ForceFault busy={busy} onFault={onFault} />
        <div className="flex gap-2">
          <button type="button" className={`${buttonClass({ size: 'sm' })} flex-1`} disabled={busy || offline} onClick={onOffline}>
            <Icon name="wifi-off" size={14} />
            Set offline
          </button>
          <button
            type="button"
            className={`${buttonClass({ size: 'sm' })} flex-1`}
            disabled={busy || !canReconnect}
            onClick={onReconnect}
          >
            <Icon name="refresh" size={14} />
            Reconnect
          </button>
        </div>
        <p className="text-caption text-muted">Events go through the live channel, so every open dashboard updates.</p>
      </div>
    </section>
  )
}
