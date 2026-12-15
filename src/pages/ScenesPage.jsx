import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import SceneEditor from '../components/scenes/SceneEditor.jsx'
import SceneList from '../components/scenes/SceneList.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveFloors } from '../hooks/useLiveFloors.js'
import { useScenesData } from '../hooks/useScenesData.js'
import { getToken } from '../lib/auth.js'
import * as homeApi from '../lib/home.js'
import { deviceGroups, devicesById } from '../lib/scenes.js'

// Scenes (`/scenes`) for the current household (design: Scenes + step builder).
// Left: the saved scenes and the built-in Good Night, each with Run. Right: the picked scene's
// editor (name and steps), or a new scene's. Owners and members only; the sidebar locks
// Scenes for guests, and this page tells them so.

const NEW = 'new'

function Message({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-base font-semibold">{title}</h1>
      {children}
    </div>
  )
}

export default function ScenesPage() {
  const { household, feed } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useScenesData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  // null = the first scene, NEW = a new scene, else a scene id.
  const [selectedId, setSelectedId] = useState(null)
  const floors = data?.floors
  const devices = useMemo(() => (floors ? devicesById(floors) : new Map()), [floors])
  const groups = useMemo(() => (floors ? deviceGroups(floors) : []), [floors])

  useLiveFloors(feed, data, reload, patch)

  if (!household) {
    return (
      <Message title="You’re not in a household yet">
        <p className="text-muted">Scenes belong to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </Message>
    )
  }
  if (role === 'GUEST') {
    return (
      <Message title="Scenes are for owners and members">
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
        Loading scenes…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the scenes.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const token = getToken()
  const homeId = household.id
  const { scenes } = data
  // A deleted or unknown id falls back to the first scene; with none, a new scene's form.
  const picked = selectedId === NEW ? null : (scenes.find((s) => s.id === selectedId) ?? scenes[0] ?? null)
  const creating = selectedId === NEW || !picked

  // The backend can't update a scene, so saving changes creates the new version, then deletes
  // the old one (in that order, so a failure never loses the scene). A failed create shows in
  // the editor; a failed delete is a toast (the old version is then listed twice).
  async function save(body) {
    const scene = await homeApi.createScene(token, homeId, body)
    if (!creating) await run(() => homeApi.deleteScene(token, homeId, picked.id))
    setSelectedId(scene.id)
    reload()
  }

  async function remove() {
    await run(() => homeApi.deleteScene(token, homeId, picked.id))
    setSelectedId(null)
  }

  const runScene = (scene) => run(() => homeApi.runScene(token, homeId, scene.id))

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Scenes</h1>
          <p className="text-muted">Run several commands at once. Every run can be undone from the dashboard or Command history.</p>
        </div>
        <button type="button" className={buttonClass({ variant: 'primary' })} onClick={() => setSelectedId(NEW)}>
          <Icon name="plus" size={16} />
          New scene
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 wide:grid-cols-[380px_minmax(0,1fr)]">
        <SceneList
          scenes={scenes}
          selectedId={creating ? null : picked.id}
          busy={busy}
          onSelect={setSelectedId}
          onRun={runScene}
          onGoodNight={() => run(() => homeApi.runGoodNight(token, homeId))}
        />
        <SceneEditor
          key={creating ? NEW : picked.id}
          scene={creating ? null : picked}
          devices={devices}
          groups={groups}
          busy={busy}
          onSave={save}
          onDelete={remove}
          onRun={() => runScene(picked)}
          onCancel={() => setSelectedId(null)}
        />
      </div>

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
