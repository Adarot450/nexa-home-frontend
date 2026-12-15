import { useCallback, useId, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss.js'
import Icon from '../ui/Icon.jsx'

// The group header's options (⋯) menu (design: Rooms & groups › Group options):
// Rename, Add devices, Add subgroup, Move and Delete group. Adding needs an ungrouped device in the
// room (`canAdd`). Rename and Move need the group to have a device (`canEdit`): the backend refuses
// to save one without, which is what a group with subgroups is after its last device was deleted.

const ITEM =
  'flex h-10 w-full cursor-pointer items-center gap-3 rounded-input px-3 text-left text-control font-medium disabled:cursor-not-allowed disabled:opacity-45'

const ACTION = `${ITEM} text-ink-2 enabled:hover:bg-surface-2 enabled:hover:text-ink`

export default function GroupMenu({ groupName, canAdd, canEdit, canMove, onRename, onAdd, onAddSubgroup, onMove, onDelete }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  const pick = (action) => () => {
    close()
    action()
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        aria-label={`Options for ${groupName}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Icon name="more" size={16} />
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-20 mt-1.5 flex w-56 flex-col rounded-2xl border border-border bg-surface p-1.5 shadow-e3"
        >
          <button type="button" className={ACTION} disabled={!canEdit} onClick={pick(onRename)}>
            <Icon name="edit" size={16} />
            Rename
          </button>
          <button type="button" className={ACTION} disabled={!canAdd} onClick={pick(onAdd)}>
            <Icon name="plus" size={16} />
            Add devices
          </button>
          <button type="button" className={ACTION} disabled={!canAdd} onClick={pick(onAddSubgroup)}>
            <Icon name="folder" size={16} />
            Add subgroup
          </button>
          {canMove && (
            <button type="button" className={ACTION} disabled={!canEdit} onClick={pick(onMove)}>
              <Icon name="layers" size={16} />
              Move
            </button>
          )}
          {!canAdd && (
            <p className="px-3 py-1.5 text-xs text-muted">
              Every device in this room is in a group. Remove one from its group to add it here or to a subgroup.
            </p>
          )}
          {!canEdit && (
            <p className="px-3 py-1.5 text-xs text-muted">This group needs a device before you can rename or move it.</p>
          )}
          <div className="my-1 h-px bg-border" />
          <button type="button" className={`${ITEM} text-fault hover:bg-fault-soft`} onClick={pick(onDelete)}>
            <Icon name="trash" size={16} />
            Delete group
          </button>
        </div>
      )}
    </div>
  )
}
