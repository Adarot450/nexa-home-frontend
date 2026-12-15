import { useMemo } from 'react'
import { Link, useNavigate, useOutletContext, useParams } from 'react-router'
import RuleEditor from '../components/automations/RuleEditor.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveFloors } from '../hooks/useLiveFloors.js'
import { useRuleEditorData } from '../hooks/useRuleEditorData.js'
import { getToken } from '../lib/auth.js'
import { createRule, deleteRule, updateRule } from '../lib/home.js'
import { devicesById } from '../lib/scenes.js'
import { ruleIdParamSchema } from '../schemas/rules.js'

// Rule editor (`/automations/new` and `/automations/:ruleId`) for the current household
// (design: Rule editor: When / If / Then). Saving or deleting goes back to Automations.
// Owners and members only, like Automations.

function Message({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-base font-semibold">{title}</h1>
      {children}
    </div>
  )
}

const BackLink = () => (
  <Link to="/automations" className={buttonClass()}>
    Back to Automations
  </Link>
)

export default function RuleEditorPage() {
  const { household, feed } = useOutletContext()
  const { ruleId: rawRuleId } = useParams()
  const navigate = useNavigate()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useRuleEditorData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const floors = data?.floors
  const devices = useMemo(() => (floors ? devicesById(floors) : new Map()), [floors])

  // Live statuses and readings keep the action warnings and "now" hints current.
  useLiveFloors(feed, data, reload, patch)

  if (!household) {
    return (
      <Message title="You’re not in a household yet">
        <p className="text-muted">Automations belong to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </Message>
    )
  }
  if (role === 'GUEST') {
    return (
      <Message title="Automations are for owners and members">
        <p className="text-muted">Guests control their own devices from the dashboard.</p>
        <Link to="/" className={buttonClass()}>
          Go to the dashboard
        </Link>
      </Message>
    )
  }
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading the rule…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the rule.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  // No :ruleId = a new rule. An id that isn't one of this household's rules is "not found".
  const parsedId = rawRuleId === undefined ? null : ruleIdParamSchema.safeParse(rawRuleId)
  const rule = parsedId?.success ? data.rules.find((r) => r.id === parsedId.data) : null
  if (parsedId && !rule) {
    return (
      <Message title="Rule not found">
        <p className="text-muted">It may have been deleted, or it belongs to another household.</p>
        <BackLink />
      </Message>
    )
  }

  const token = getToken()
  async function save(body) {
    if (rule) await updateRule(token, rule.id, body)
    else await createRule(token, household.id, body)
    navigate('/automations')
  }

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}
      <RuleEditor
        key={rule?.id ?? 'new'}
        rule={rule}
        floors={floors}
        devices={devices}
        busy={busy}
        onSave={save}
        onDelete={() =>
          run(async () => {
            await deleteRule(token, rule.id)
            navigate('/automations')
          })
        }
      />
      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
