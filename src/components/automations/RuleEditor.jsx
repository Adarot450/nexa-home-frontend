import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  actionWarning,
  deviceOptions,
  emptyCondition,
  emptyRuleForm,
  homeWatts,
  ruleSnapshot,
  ruleToForm,
  toRuleRequest,
} from '../../lib/automations.js'
import { deviceGroups, emptyStep } from '../../lib/scenes.js'
import { toFieldErrors } from '../../schemas/api.js'
import { errorsUnder, ruleFormSchema } from '../../schemas/rules.js'
import StepRow from '../scenes/StepRow.jsx'
import ConfirmDelete from '../ui/ConfirmDelete.jsx'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass } from '../ui/styles.js'
import AddConditionMenu from './AddConditionMenu.jsx'
import ConditionRow from './ConditionRow.jsx'
import RuleAside from './RuleAside.jsx'
import RuleBlock, { Connector } from './RuleBlock.jsx'
import TriggerEditor from './TriggerEditor.jsx'

// Rule editor (design: Rule editor: When / If / Then) for a saved rule or a new one (`rule`
// null). Save sends the whole rule (PUT replaces it). The page mounts it with `key` = the rule's
// id. `onSave(body)` and `onDelete()` reject with the ApiError on failure.

// Actions whose device was deleted since the rule was saved: { [index]: message }.
function missingDevices(actions, devices) {
  const errors = {}
  actions.forEach((action, i) => {
    if (action.deviceId && !devices.has(action.deviceId)) errors[i] = 'Remove this action: its device no longer exists.'
  })
  return errors
}

function validate(form, devices) {
  const result = ruleFormSchema.safeParse(form)
  const byAction = missingDevices(form.actions, devices)
  if (result.success && Object.keys(byAction).length === 0) return { data: result.data, errors: {} }
  if (result.success) return { errors: { byAction } }
  const fields = toFieldErrors(result.error)
  return {
    errors: {
      name: fields.name,
      cooldown: fields.cooldown,
      // `actions` also collects the per-action messages; show it only when there are none.
      actions: form.actions.length === 0 ? fields.actions : null,
      trigger: errorsUnder(result.error, 'trigger'),
      byCondition: errorsUnder(result.error, 'conditions'),
      byAction: { ...byAction, ...errorsUnder(result.error, 'actions') },
    },
  }
}

export default function RuleEditor({ rule, floors, devices, busy, onSave, onDelete }) {
  const initial = useMemo(() => (rule ? ruleToForm(rule) : emptyRuleForm()), [rule])
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const dirty = ruleSnapshot(form) !== ruleSnapshot(initial)
  const options = useMemo(() => ({ sensors: deviceOptions(floors, 'SENSOR'), all: deviceOptions(floors) }), [floors])
  const actionGroups = useMemo(() => deviceGroups(floors), [floors])

  const update = (fields) => setForm((f) => ({ ...f, ...fields }))
  const setList = (field, change) => setForm((f) => ({ ...f, [field]: change(f[field]) }))
  const replaceAt = (field, i, row) => setList(field, (rows) => rows.map((r, j) => (j === i ? row : r)))
  const removeAt = (field, i) => setList(field, (rows) => rows.filter((_, j) => j !== i))
  const moveAction = (i, delta) =>
    setList('actions', (actions) => {
      const next = [...actions]
      ;[next[i], next[i + delta]] = [next[i + delta], next[i]]
      return next
    })

  async function handleSubmit(event) {
    event.preventDefault()
    const { data, errors: found } = validate(form, devices)
    setErrors(found)
    setFormError(data ? null : 'Some fields need attention.')
    if (!data) return
    setSaving(true)
    try {
      await onSave(toRuleRequest(data))
    } catch (error) {
      // The backend's checks beyond the form's (e.g. a device from another home) come back as
      // BAD_REQUEST with a message, shown with its code like the design's error box.
      setFormError(`${error.message} (${error.code})`)
      setSaving(false)
    }
  }

  const triggerErrors = errors.trigger ?? {}
  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <nav className="flex items-center gap-1.5 text-small text-muted" aria-label="Breadcrumb">
        <Link to="/automations" className="hover:text-ink">
          Automations
        </Link>
        <Icon name="chev-right" size={14} />
        <span className="text-ink">{rule ? rule.name : 'New rule'}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-130">
          <TextField
            id="rule-name"
            label="Rule name"
            value={form.name}
            onChange={(event) => update({ name: event.target.value })}
            maxLength={60}
            autoFocus={!rule}
            error={errors.name}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {rule && <ConfirmDelete name={rule.name} noun="rule" busy={busy} onDelete={onDelete} />}
          <Link to="/automations" className={buttonClass({ variant: 'ghost' })}>
            Cancel
          </Link>
          <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={saving || (rule && !dirty)}>
            <Icon name="check" size={16} />
            {saving ? 'Saving…' : rule ? 'Save rule' : 'Create rule'}
          </button>
        </div>
      </div>

      <FormAlert>{formError}</FormAlert>

      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col">
          <RuleBlock kind="WHEN" title="Trigger · pick exactly one">
            <TriggerEditor
              trigger={form.trigger}
              errors={triggerErrors}
              options={options}
              devices={devices}
              onChange={(trigger) => update({ trigger })}
            />
          </RuleBlock>
          <Connector />
          <RuleBlock
            kind="IF"
            title="Conditions · optional, all must be true"
            note={`${form.conditions.length} ${form.conditions.length === 1 ? 'condition' : 'conditions'}`}
          >
            {form.conditions.length > 0 && (
              <ol className="flex flex-col gap-2">
                {form.conditions.map((condition, i) => (
                  <ConditionRow
                    key={condition.key}
                    condition={condition}
                    index={i}
                    error={errors.byCondition?.[i]}
                    options={options}
                    devices={devices}
                    homeWatts={homeWatts(floors)}
                    onChange={(row) => replaceAt('conditions', i, row)}
                    onRemove={() => removeAt('conditions', i)}
                  />
                ))}
              </ol>
            )}
            <AddConditionMenu
              used={form.conditions.map((condition) => condition.type)}
              onAdd={(type) => setList('conditions', (rows) => [...rows, emptyCondition(type)])}
            />
          </RuleBlock>
          <Connector />
          <RuleBlock kind="THEN" title="Actions · run in order">
            {form.actions.length > 0 && (
              <ol className="flex flex-col gap-2">
                {form.actions.map((action, i) => (
                  <StepRow
                    key={action.key}
                    step={action}
                    index={i}
                    count={form.actions.length}
                    device={devices.get(action.deviceId)}
                    groups={actionGroups}
                    error={errors.byAction?.[i]}
                    noun="Action"
                    warningFor={actionWarning}
                    onChange={(row) => replaceAt('actions', i, row)}
                    onRemove={() => removeAt('actions', i)}
                    onMove={(delta) => moveAction(i, delta)}
                  />
                ))}
              </ol>
            )}
            {errors.actions && <p className="text-xs font-medium text-fault">{errors.actions}</p>}
            <button
              type="button"
              className={`${buttonClass({ size: 'sm' })} self-start border-dashed`}
              onClick={() => setList('actions', (rows) => [...rows, emptyStep()])}
            >
              <Icon name="plus" size={14} />
              Add action
            </button>
          </RuleBlock>
        </div>

        <RuleAside form={form} errors={errors} devices={devices} onChange={update} />
      </div>
    </form>
  )
}
