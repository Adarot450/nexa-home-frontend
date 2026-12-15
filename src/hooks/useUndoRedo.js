import { useState } from 'react'
import { getToken } from '../lib/auth.js'
import { redoLastCommand, undoLastCommand } from '../lib/home.js'

// Undo and Redo for a page (dashboard, Command history), run through `run` from useHomeAction.
// The backend keeps a redo stack but doesn't expose it, so the page remembers what it undid
// (newest first) and offers Redo while that list isn't empty. Any new command clears the
// backend's stack, so pages call `forget()` when they run one, and a Redo the backend no longer
// has ("undone": false) clears the list and says so. The list is per household and per visit.
// Returns { undo, redo, nextRedo (the command Redo would run, or null), forget }.

export function useUndoRedo(homeId, run) {
  const [state, setState] = useState({ homeId, commands: [] })
  const commands = state.homeId === homeId ? state.commands : []
  const update = (change) => setState((s) => ({ homeId, commands: change(s.homeId === homeId ? s.commands : []) }))

  const undo = () =>
    run(async () => {
      const result = await undoLastCommand(getToken(), homeId)
      if (result.undone && result.command) update((list) => [result.command, ...list])
    })

  const redo = () =>
    run(async () => {
      let result
      try {
        result = await redoLastCommand(getToken(), homeId)
      } catch (error) {
        // 404: the command's device was deleted, and the backend dropped the command.
        if (error.status === 404) update((list) => list.slice(1))
        throw error
      }
      if (result.undone) {
        update((list) => list.slice(1))
        return
      }
      update(() => [])
      // Not a backend error, so no code: the toast shows this title instead.
      throw Object.assign(new Error('A newer command replaced it, so there is nothing left to redo.'), {
        title: 'Nothing to redo',
      })
    })

  const forget = () => {
    if (commands.length > 0) update(() => [])
  }

  return { undo, redo, nextRedo: commands[0] ?? null, forget }
}
