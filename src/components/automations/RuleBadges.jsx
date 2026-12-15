// Small labels shared by Automations and the rule editor (design: Rule builder blocks,
// Rule result badges).

const KEY_TINT = {
  WHEN: 'bg-rule-when-soft text-rule-when',
  IF: 'bg-rule-if-soft text-rule-if',
  THEN: 'bg-accent-soft text-accent',
}

// WHEN / IF / THEN. `small` is the inline size used in rule summaries.
export function RuleKey({ kind, small = false }) {
  const size = small ? 'h-5 px-2 text-[10px]' : 'h-6.5 px-2.5 text-caption'
  return (
    <span
      className={`inline-flex flex-none items-center justify-center rounded-[7px] font-[750] tracking-[0.08em] ${size} ${KEY_TINT[kind]}`}
    >
      {kind}
    </span>
  )
}

const RESULT_TINT = {
  SUCCESS: 'bg-online-soft text-online',
  PARTIAL: 'bg-warning-soft text-warning',
  FAILED: 'bg-fault-soft text-fault',
}

export function ResultBadge({ result }) {
  return (
    <span
      className={`inline-flex h-6 flex-none items-center rounded-full px-2.5 text-caption font-[650] tracking-[0.02em] whitespace-nowrap ${RESULT_TINT[result]}`}
    >
      {result}
    </span>
  )
}
