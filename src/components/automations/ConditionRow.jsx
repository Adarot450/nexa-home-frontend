import { OPERATORS, conditionType, formatAmount, metricsFor, unitFor } from '../../lib/automations.js'
import Icon from '../ui/Icon.jsx'
import Segmented from '../ui/Segmented.jsx'
import { DeviceSelect, FieldError, NumberInput, OptionSelect, TimeInput } from './fields.jsx'

// Rule editor › IF: one condition, by type (device state, device healthy, time range, recent
// motion, total home power), with remove. `options` = { sensors, all } device groups for the
// pickers; `devices` maps ids to live devices; `homeWatts` is the home's live draw.

const MOTION_OPTIONS = [
  { value: 'yes', label: 'motion' },
  { value: 'no', label: 'none' },
]
const REMOVE =
  'ml-auto grid size-8 flex-none cursor-pointer place-items-center rounded-lg text-ink-2 hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-accent'

const Words = ({ children }) => <span className="text-small text-muted">{children}</span>

function StateFields({ condition, n, invalid, options, devices, set }) {
  const device = devices.get(condition.deviceId)
  const pickDevice = (deviceId) => {
    const metrics = metricsFor(devices.get(deviceId))
    set({ deviceId, metric: metrics.includes(condition.metric) ? condition.metric : metrics[0] })
  }
  return (
    <>
      <DeviceSelect
        value={condition.deviceId}
        groups={options.all}
        known={Boolean(device)}
        label={`Condition ${n} device`}
        invalid={invalid && !condition.deviceId}
        onChange={pickDevice}
      />
      {condition.deviceId && (
        <OptionSelect
          value={condition.metric}
          options={metricsFor(device, condition.metric).map((metric) => ({ value: metric, label: metric }))}
          label={`Condition ${n} metric`}
          onChange={(metric) => set({ metric })}
        />
      )}
      <OptionSelect
        value={condition.operator}
        options={OPERATORS}
        label={`Condition ${n} operator`}
        width="w-16"
        onChange={(operator) => set({ operator })}
      />
      <NumberInput
        value={condition.value}
        label={`Condition ${n} value`}
        unit={unitFor(condition.metric)}
        invalid={invalid && Boolean(condition.deviceId)}
        onChange={(value) => set({ value })}
      />
    </>
  )
}

function HealthyFields({ condition, n, invalid, options, devices, set }) {
  return (
    <>
      <DeviceSelect
        value={condition.deviceId}
        groups={options.all}
        known={devices.has(condition.deviceId)}
        label={`Condition ${n} device`}
        invalid={invalid}
        onChange={(deviceId) => set({ deviceId })}
      />
      <Words>is not FAULT or OFFLINE</Words>
    </>
  )
}

function TimeRangeFields({ condition, n, invalid, set }) {
  const { fromTime, toTime } = condition
  return (
    <>
      <Words>from</Words>
      <TimeInput value={fromTime} label={`Condition ${n} from`} invalid={invalid && !fromTime} onChange={(value) => set({ fromTime: value })} />
      <Words>to</Words>
      <TimeInput value={toTime} label={`Condition ${n} to`} invalid={invalid && !toTime} onChange={(value) => set({ toTime: value })} />
      {fromTime && toTime && fromTime > toTime && <span className="text-caption text-muted">crosses midnight</span>}
    </>
  )
}

function MotionFields({ condition, n, invalid, options, devices, set }) {
  return (
    <>
      <DeviceSelect
        value={condition.deviceId}
        groups={options.sensors}
        known={devices.has(condition.deviceId)}
        label={`Condition ${n} sensor`}
        placeholder="Pick a sensor"
        invalid={invalid && !condition.deviceId}
        onChange={(deviceId) => set({ deviceId })}
      />
      <Segmented
        label={`Condition ${n} expects`}
        options={MOTION_OPTIONS}
        value={condition.expectRecent ? 'yes' : 'no'}
        onChange={(value) => set({ expectRecent: value === 'yes' })}
      />
      <Words>in the last</Words>
      <NumberInput
        value={condition.windowSeconds}
        label={`Condition ${n} seconds`}
        unit="s"
        width="w-20"
        invalid={invalid && Boolean(condition.deviceId)}
        onChange={(windowSeconds) => set({ windowSeconds })}
      />
    </>
  )
}

function PowerFields({ condition, n, invalid, homeWatts, set }) {
  return (
    <>
      <Words>home draws</Words>
      <OptionSelect
        value={condition.operator}
        options={OPERATORS}
        label={`Condition ${n} operator`}
        width="w-16"
        onChange={(operator) => set({ operator })}
      />
      <NumberInput value={condition.value} label={`Condition ${n} watts`} unit="W" invalid={invalid} onChange={(value) => set({ value })} />
      <span className="text-caption text-muted">now {formatAmount(homeWatts, 'W')}</span>
    </>
  )
}

const FIELDS = {
  STATE: StateFields,
  HEALTHY: HealthyFields,
  TIME_RANGE: TimeRangeFields,
  RECENT_MOTION: MotionFields,
  TOTAL_POWER: PowerFields,
}

export default function ConditionRow({ condition, index, error, options, devices, homeWatts, onChange, onRemove }) {
  const n = index + 1
  const type = conditionType(condition.type)
  const Fields = FIELDS[condition.type]
  const set = (fields) => onChange({ ...condition, ...fields })
  return (
    <li className={`flex flex-col gap-2 rounded-xl border bg-surface-2 px-3 py-2.5 ${error ? 'border-fault' : 'border-border'}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Icon name={type.icon} size={16} className="text-muted" />
        <span className="w-28 text-small font-semibold">{type.label}</span>
        <Fields
          condition={condition}
          n={n}
          invalid={Boolean(error)}
          options={options}
          devices={devices}
          homeWatts={homeWatts}
          set={set}
        />
        <button type="button" className={REMOVE} aria-label={`Remove condition ${n}`} onClick={onRemove}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <FieldError>{error}</FieldError>
    </li>
  )
}
