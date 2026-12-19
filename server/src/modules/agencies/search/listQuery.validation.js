import { z } from 'zod'
import { STAGES } from '../stages.js'
import { findCountryCode } from '../countries.js'
import { isValidObjectId } from '../../../shared/objectId.js'

// An empty value (?stage=) means "no filter", the same as leaving it out.
function optional(schema) {
  return z.preprocess((value) => (value === '' ? undefined : value), schema.optional())
}

const country = z.string().transform((value, ctx) => {
  const code = findCountryCode(value)
  if (!code) {
    ctx.addIssue({ code: 'custom', message: 'Unknown country' })
    return z.NEVER
  }
  return code
})

// GET /api/agencies?q=pixel&stage=contacted&country=UK&owner=<id>&page=2
export const listQuerySchema = z.object({
  q: optional(z.string().trim().max(100, { error: 'Use at most 100 characters' })),
  stage: optional(z.enum(STAGES, { error: `Stage must be one of: ${STAGES.join(', ')}` })),
  country: optional(country),
  owner: optional(z.string().refine(isValidObjectId, { error: 'Owner must be a user id' })),
  page: optional(
    z.coerce
      .number({ error: 'Page must be a whole number from 1' })
      .int({ error: 'Page must be a whole number from 1' })
      .min(1, { error: 'Page must be a whole number from 1' }),
  ),
})
