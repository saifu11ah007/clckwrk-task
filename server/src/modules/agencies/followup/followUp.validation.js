import { z } from 'zod'

const FOLLOW_UP_ERROR = 'Follow-up must be a date and time like 2026-12-24T10:00:00+05:00, or null to clear it'

// A date and time with its time zone ("Z" or "+05:00"), so it is stored as the right moment.
const dateTime = z.iso
  .datetime({ offset: true, error: FOLLOW_UP_ERROR })
  .transform((value) => new Date(value))

// PATCH /api/agencies/:id/follow-up  { "followUpAt": "2026-12-24T10:00:00+05:00" }
// A past time is allowed, to log a missed follow-up (D-35). null clears it.
export const followUpSchema = z.object({
  followUpAt: z.union([dateTime, z.null()], { error: FOLLOW_UP_ERROR }),
})
