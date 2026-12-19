import { z } from 'zod'
import { STAGES } from '../stages.js'

const stage = (label) =>
  z.enum(STAGES, { error: `${label} must be one of: ${STAGES.join(', ')}` })

// PATCH /api/agencies/:id/stage  { "from": "found", "to": "contacted" }
// "from" is the stage the user saw on screen, so a move made by someone else
// in the meantime can be noticed instead of overwritten.
export const stageChangeSchema = z.object({
  from: stage('From'),
  to: stage('To'),
})
