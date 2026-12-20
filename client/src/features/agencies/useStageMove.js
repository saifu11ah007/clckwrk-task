import { useCallback } from 'react'
import { emit } from '../../shared/events.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from './agenciesApi.js'
import { STAGE_LABEL } from './stages.js'

// Moves an agency to another stage from anywhere (board drag, swipe, drawer chips).
// The card moves at once (an "optimistic" update, undone if the server says no).
// The server gets { from, to }, so a move made by someone else in the meantime
// comes back as 409 instead of being overwritten.
export function useStageMove() {
  const showToast = useToast()

  const move = useCallback(
    async (agency, to, { isUndo = false } = {}) => {
      const from = agency.stage
      if (from === to) return
      emit('agency-updated', { agency: { ...agency, stage: to }, optimistic: true })

      try {
        const { agency: saved } = await agenciesApi.moveStage(agency.id, from, to)
        emit('agency-updated', { agency: saved, landed: true })
        if (isUndo) {
          showToast(`Moved ${saved.name} back to ${STAGE_LABEL[saved.stage]}`)
          return
        }
        if (to === 'client') emit('celebrate')
        showToast(`Moved ${saved.name} to ${STAGE_LABEL[to]}`, {
          undo: () => move(saved, from, { isUndo: true }),
        })
      } catch (err) {
        emit('agency-updated', { agency, optimistic: true }) // put the card back
        if (err.status === 401) return // the session dialog takes over
        showToast(err.message) // e.g. "Stage changed, please reload"
        if (err.status === 409 || err.status === 404) emit('agencies-reload')
      }
    },
    [showToast],
  )

  return move
}
