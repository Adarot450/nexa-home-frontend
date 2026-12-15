import { DAYS, OPERATORS, STATUSES, TRIGGER_TYPES, formatAmount, metricsFor, testOperator, unitFor } from '../../lib/automations.js'
import Icon from '../ui/Icon.jsx'
import Segmented from '../ui/Segmented.jsx'
import { DeviceSelect, FieldError, NumberInput, OptionSelect, TimeInput } from './fields.jsx'

// Rule editor › WHEN: the trigger type (sensor reading, time of day, device event) and its
// fields. `errors` = { field: message } from the form schema. `options` = { sensors, all }
// device groups for the pickers; `devices` maps ids to live devices.

const TYPE_BUTTON =
  'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const DAY_BUTTON =
  'grid h-9 w-10 cursor-pointer place-items-center rounded-[9px] border text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const STATUS_OPTIONS = STATUSES.map((status) => ({ value: status, label: status }))

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-small font-semibold text-ink-2">{label}</span>
      {children}
    </div>
  )
}

// "Now 27.0 °C: the trigger matches now", from the sensor's last reading.
function LiveHint({ device, trigger }) {
  const reading = device?.readings[trigger.metric]
  if (typeof reading !== 'number') return null
  const threshold = Number(trigger.threshold.replace(/,/g, ''))
  const matches = trigger.threshold.trim() !== '' && testOperator(trigger.operator, reading, threshold)
  return (
    <p className="flex items-center gap-2 rounded-input bg-surface-2 px-3 py-2.5 text-small">
      <span className={`size-2 rounded-full ${matches ? 'bg-online' : 'bg-faint'}`} aria-hidden="true" />
      <span>
        Now <b className="tabular-nums">{formatAmount(reading, unitFor(trigger.metric))}</b>:{' '}
        {matches ? 'the trigger matches now' : 'the trigger doesn’t match now'}
      </span>
    </p>
  )
}

function SensorFields({ trigger, errors, options, devices, set }) {
  const device = devices.get(trigger.deviceId)
  const metrics = metricsFor(device, trigger.metric)
  function pickDevice(deviceId) {
    const next = metricsFor(devices.get(deviceId))
    set({ deviceId, metric: next.includes(trigger.metric) ? trigger.metric : next[0] })
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2.5">
        <Field label="Sensor">
          <DeviceSelect
            value={trigger.deviceId}
            groups={options.sensors}
            known={Boolean(device)}
            label="Trigger sensor"
            placeholder="Pick a sensor"
            invalid={Boolean(errors.deviceId)}
            onChange={pickDevice}
          />
        </Field>
        <Field label="Metric">
          <OptionSelect
            value={trigger.metric}
            options={metrics.map((metric) => ({ value: metric, label: metric }))}
            label="Trigger metric"
            onChange={(metric) => set({ metric })}
          />
        </Field>
        <Field label="Operator">
          <OptionSelect
            value={trigger.operator}
            options={OPERATORS}
            label="Trigger operator"
            width="w-16"
            onChange={(operator) => set({ operator })}
          />
        </Field>
        <Field label="Threshold">
          <NumberInput
            value={trigger.threshold}
            label="Threshold"
            unit={unitFor(trigger.metric)}
            invalid={Boolean(errors.threshold)}
            onChange={(threshold) => set({ threshold })}
          />
        </Field>
      </div>
      <FieldError>{errors.deviceId ?? errors.metric ?? errors.threshold}</FieldError>
      <LiveHint device={device} trigger={trigger} />
    </div>
  )
}

function TimeFields({ trigger, errors, set }) {
  const toggleDay = (day) =>
    set({ days: trigger.days.includes(day) ? trigger.days.filter((d) => d !== day) : [...trigger.days, day] })
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-4">
        <Field label="At">
          <TimeInput value={trigger.time} label="Trigger time" invalid={Boolean(errors.time)} onChange={(time) => set({ time })} />
        </Field>
        <Field label="Days">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Days">
            {DAYS.map((day) => {
              const on = trigger.days.includes(day.value)
              return (
                <button
                  key={day.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleDay(day.value)}
                  className={`${DAY_BUTTON} ${on ? 'border-accent bg-accent text-accent-ink' : 'border-border-strong bg-surface text-muted hover:text-ink'}`}
                >
                  {day.label}
                </button>
              )
            })}
          </div>
        </Field>
      </div>
      <FieldError>{errors.time}</FieldError>
      <p className="text-xs text-muted">Cairo time. No days picked means every day.</p>
    </div>
  )
}

function EventFields({ trigger, errors, options, devices, set }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2.5">
        <Field label="Device">
          <DeviceSelect
            value={trigger.deviceId}
            groups={options.all}
            known={devices.has(trigger.deviceId)}
            label="Trigger device"
            invalid={Boolean(errors.deviceId)}
            onChange={(deviceId) => set({ deviceId })}
          />
        </Field>
        <Field label="Changes to">
          <Segmented label="Status" options={STATUS_OPTIONS} value={trigger.status} onChange={(status) => set({ status })} />
        </Field>
      </div>
      <FieldError>{errors.deviceId}</FieldError>
    </div>
  )
}

export default function TriggerEditor({ trigger, errors, options, devices, onChange }) {
  const set = (fields) => onChange({ ...trigger, ...fields })
  // The sensor picker only lists sensors, so a device picked for a device event doesn't carry over.
  function pickType(type) {
    const keepDevice = type !== 'SENSOR' || devices.get(trigger.deviceId)?.kind === 'SENSOR'
    set({ type, deviceId: keepDevice ? trigger.deviceId : '' })
  }
  const fields = { trigger, errors, options, devices, set }
  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Trigger type">
        {TRIGGER_TYPES.map((option) => {
          const on = trigger.type === option.value
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={on}
              onClick={() => pickType(option.value)}
              className={`${TYPE_BUTTON} ${on ? 'border-accent bg-accent-soft text-accent ring-1 ring-accent' : 'border-border-strong bg-surface hover:bg-surface-2'}`}
            >
              <Icon name={option.icon} size={16} />
              {option.label}
            </button>
          )
        })}
      </div>
      {trigger.type === 'SENSOR' && <SensorFields {...fields} />}
      {trigger.type === 'TIME' && <TimeFields {...fields} />}
      {trigger.type === 'DEVICE_EVENT' && <EventFields {...fields} />}
    </>
  )
}
