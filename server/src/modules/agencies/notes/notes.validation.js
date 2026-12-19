import { z } from 'zod'

export const MAX_NOTE_LENGTH = 2000

// POST /api/agencies/:id/notes and PATCH /api/agencies/:id/notes/:noteId
// Body: { "text": "Called, they want a proposal by Friday" }
export const noteTextSchema = z.object({
  text: z
    .string({ error: 'Text is required' })
    .trim()
    .min(1, { error: 'Text is required' })
    .max(MAX_NOTE_LENGTH, { error: `Use at most ${MAX_NOTE_LENGTH} characters` }),
})
