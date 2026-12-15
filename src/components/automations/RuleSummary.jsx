import { actionsText, conditionText, triggerText } from '../../lib/automations.js'
import { RuleKey } from './RuleBadges.jsx'

// One rule as a WHEN … IF … THEN … line (Automations list rows). Conditions are joined with
// " · "; IF is left out when there are none. `devices` maps ids to devices for names.
export default function RuleSummary({ rule, devices }) {
  const conditions = rule.conditions.map((condition) => conditionText(condition, devices)).join(' · ')
  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-small text-ink-2">
      <RuleKey kind="WHEN" small />
      <span>{triggerText(rule.trigger, devices)}</span>
      {conditions && (
        <>
          <RuleKey kind="IF" small />
          <span>{conditions}</span>
        </>
      )}
      <RuleKey kind="THEN" small />
      <span>{actionsText(rule.actions, devices)}</span>
    </p>
  )
}
