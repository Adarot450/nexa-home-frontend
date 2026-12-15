import { actionText, conditionText, cooldownHint, draftRule, triggerText } from '../../lib/automations.js'
import { PowerSwitch } from '../devices/DeviceControls.jsx'
import { CARD } from '../ui/styles.js'
import { FieldError, NumberInput } from './fields.jsx'

// Rule editor › the right column: Settings (enabled, cooldown) and the rule "In plain words",
// read from the form as it is (unparsed numbers show as "…").

const CARD_HEAD = 'border-b border-border px-5 py-4 text-sm font-semibold'

function Settings({ form, errors, onChange }) {
  const seconds = Number(form.cooldown)
  return (
    <section className={CARD} aria-labelledby="rule-settings-title">
      <h2 id="rule-settings-title" className={CARD_HEAD}>
        Settings
      </h2>
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-small font-semibold">Enabled</div>
            <div className="text-caption text-muted">Off: the rule never fires</div>
          </div>
          <PowerSwitch on={form.enabled} label="Enabled" onChange={(enabled) => onChange({ enabled })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rule-cooldown" className="text-small font-semibold text-ink-2">
            Cooldown
          </label>
          <NumberInput
            id="rule-cooldown"
            value={form.cooldown}
            unit="seconds"
            invalid={Boolean(errors.cooldown)}
            onChange={(cooldown) => onChange({ cooldown })}
          />
          <FieldError>{errors.cooldown}</FieldError>
          <p className="text-xs text-muted">{cooldownHint(seconds)}</p>
        </div>
      </div>
    </section>
  )
}

function PlainWords({ form, devices }) {
  const rule = draftRule(form)
  const conditions = rule.conditions.map((condition) => conditionText(condition, devices))
  const actions = rule.actions.map((action) => actionText(action, devices))
  return (
    <section className={CARD} aria-labelledby="rule-words-title">
      <h2 id="rule-words-title" className={CARD_HEAD}>
        In plain words
      </h2>
      <p className="p-5 leading-relaxed">
        When <b>{triggerText(rule.trigger, devices)}</b>
        {conditions.length > 0 && (
          <>
            , if <b>{conditions.join(' and ')}</b>
          </>
        )}
        , then <b>{actions.length > 0 ? actions.join(', ') : 'nothing yet'}</b>.
      </p>
    </section>
  )
}

export default function RuleAside({ form, errors, devices, onChange }) {
  return (
    <aside className="flex flex-col gap-4">
      <Settings form={form} errors={errors} onChange={onChange} />
      <PlainWords form={form} devices={devices} />
    </aside>
  )
}
