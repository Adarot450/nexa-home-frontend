import { useMemo, useState } from 'react'
import { emptyStep, formSnapshot, stepFromDto, toSceneRequest } from '../../lib/scenes.js'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { sceneFormSchema, stepErrors } from '../../schemas/scenes.js'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import TextField from '../ui/TextField.jsx'
import { CARD, OVERLINE, buttonClass } from '../ui/styles.js'
import StepRow from './StepRow.jsx'

// Scenes › the editor card, for a saved scene or a new one (`scene` null). Steps run top to
// bottom; Save sends every step (PUT replaces them all). The page mounts it with `key` = the
// scene's id, so picking another scene starts from that scene's saved state. After a save the
// page reloads; the reloaded scene then matches the form, so it no longer shows as unsaved.
// `onSave(body)` and `onDelete()` reject with the ApiError on failure.

function initialForm(scene) {
  return scene
    ? { name: scene.name, steps: scene.stepList.map(stepFromDto) }
    : { name: '', steps: [emptyStep()] }
}

// Steps whose device was deleted since the scene was saved: { [index]: message }.
function missingDevices(steps, devices) {
  const errors = {}
  steps.forEach((step, i) => {
    if (step.deviceId && !devices.has(step.deviceId)) errors[i] = 'Remove this step: its device no longer exists.'
  })
  return errors
}

function DeleteControl({ name, busy, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return (
      <button type="button" className={buttonClass({ variant: 'danger', size: 'sm' })} onClick={() => setConfirming(true)}>
        <Icon name="trash" size={14} />
        Delete
      </button>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm delete">
      <span className="text-small font-medium">Delete {name}?</span>
      <button type="button" className={buttonClass({ size: 'sm' })} onClick={() => setConfirming(false)}>
        Keep
      </button>
      <button type="button" className={buttonClass({ variant: 'dangerSolid', size: 'sm' })} disabled={busy} onClick={onDelete}>
        Delete scene
      </button>
    </div>
  )
}

export default function SceneEditor({ scene, devices, groups, busy, onSave, onDelete, onRun, onCancel }) {
  const initial = useMemo(() => initialForm(scene), [scene])
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const dirty = formSnapshot(form) !== formSnapshot(initial)

  const setSteps = (update) => setForm((f) => ({ ...f, steps: update(f.steps) }))
  const changeStep = (i, step) => setSteps((steps) => steps.map((s, j) => (j === i ? step : s)))
  const removeStep = (i) => setSteps((steps) => steps.filter((_, j) => j !== i))
  const moveStep = (i, delta) =>
    setSteps((steps) => {
      const next = [...steps]
      ;[next[i], next[i + delta]] = [next[i + delta], next[i]]
      return next
    })

  async function handleSubmit(event) {
    event.preventDefault()
    const result = sceneFormSchema.safeParse(form)
    const fieldErrors = result.success ? {} : toFieldErrors(result.error)
    const byStep = { ...missingDevices(form.steps, devices), ...(result.success ? {} : stepErrors(result.error)) }
    if (!result.success || Object.keys(byStep).length > 0) {
      // `steps` also collects the per-step messages; show it only when there are no steps.
      setErrors({ name: fieldErrors.name, steps: form.steps.length === 0 ? fieldErrors.steps : null, byStep })
      return
    }
    setErrors({})
    setFormError(null)
    setSaving(true)
    try {
      await onSave(toSceneRequest(result.data))
    } catch (error) {
      if (error.code === 'VALIDATION_FAILED' && error.details) setErrors(detailsToFieldErrors(error.details))
      else setFormError(error.message)
    } finally {
      setSaving(false)
    }
  }

  function discard() {
    setForm(initialForm(scene))
    setErrors({})
    setFormError(null)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={CARD} aria-labelledby="scene-editor-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className={OVERLINE}>{scene ? 'Editing' : 'New scene'}</span>
          <h2 id="scene-editor-title" className="truncate text-base font-semibold">
            {scene ? scene.name : form.name.trim() || 'Untitled scene'}
          </h2>
        </div>
        {scene && (
          <div className="flex flex-wrap items-center gap-2">
            <DeleteControl name={scene.name} busy={busy} onDelete={onDelete} />
            <button
              type="button"
              className={buttonClass({ size: 'sm' })}
              onClick={onRun}
              disabled={busy || dirty}
              title={dirty ? 'Save first: Run uses the saved steps' : undefined}
            >
              <Icon name="play" size={14} />
              Run
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 p-5">
        <FormAlert>{formError}</FormAlert>
        <div className="max-w-105">
          <TextField
            id="scene-name"
            label="Scene name"
            value={form.name}
            onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
            maxLength={60}
            autoFocus={!scene}
            error={errors.name}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-small font-semibold text-ink-2">Steps</span>
            <span className="text-caption text-muted">Run top to bottom</span>
          </div>
          <ol className="flex flex-col gap-2">
            {form.steps.map((step, i) => (
              <StepRow
                key={step.key}
                step={step}
                index={i}
                count={form.steps.length}
                device={devices.get(step.deviceId)}
                groups={groups}
                error={errors.byStep?.[i]}
                onChange={(next) => changeStep(i, next)}
                onRemove={() => removeStep(i)}
                onMove={(delta) => moveStep(i, delta)}
              />
            ))}
          </ol>
          {errors.steps && <p className="text-xs font-medium text-fault">{errors.steps}</p>}
          <button
            type="button"
            className={`${buttonClass()} self-start border-dashed`}
            onClick={() => setSteps((steps) => [...steps, emptyStep()])}
          >
            <Icon name="plus" size={16} />
            Add step
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border px-5 py-4">
        <span className="mr-auto text-small text-muted">{dirty ? 'Unsaved changes' : scene ? 'All changes saved' : ''}</span>
        <button
          type="button"
          className={buttonClass({ variant: 'ghost' })}
          onClick={scene ? discard : onCancel}
          disabled={scene && !dirty}
        >
          {scene ? 'Discard' : 'Cancel'}
        </button>
        <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={saving || (scene && !dirty)}>
          {saving ? 'Saving…' : scene ? 'Save scene' : 'Create scene'}
        </button>
      </div>
    </form>
  )
}
