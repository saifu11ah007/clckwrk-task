import { z } from 'zod'
import { isValidWebsite } from './websiteKey.js'
import { findCountryCode } from './countries.js'
import { isValidObjectId } from '../../shared/objectId.js'

// Optional text: trimmed, and an empty string is stored as null.
function optionalText(maxLength) {
  return z
    .string()
    .trim()
    .max(maxLength, { error: `Use at most ${maxLength} characters` })
    .transform((value) => value || null)
    .nullable()
    .optional()
}

const name = z
  .string({ error: 'Name is required' })
  .trim()
  .min(1, { error: 'Name is required' })
  .max(120, { error: 'Use at most 120 characters' })

const website = z
  .string({ error: 'Website is required' })
  .trim()
  .min(1, { error: 'Website is required', abort: true }) // no second message when empty
  .refine(isValidWebsite, { error: 'Enter a valid website, e.g. acme.com' })

const country = z
  .string()
  .transform((value, ctx) => {
    if (!value.trim()) return null
    const code = findCountryCode(value)
    if (!code) {
      ctx.addIssue({ code: 'custom', message: 'Unknown country' })
      return z.NEVER
    }
    return code
  })
  .nullable()
  .optional()

const contactEmail = z
  .string()
  .trim()
  .toLowerCase()
  .transform((value, ctx) => {
    if (!value) return null
    if (!z.email().safeParse(value).success) {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid email' })
      return z.NEVER
    }
    return value
  })
  .nullable()
  .optional()

const ownerId = z
  .string({ error: 'Owner is required' })
  .refine(isValidObjectId, { error: 'Owner must be a user id' })

const editableFields = {
  name,
  website,
  country,
  contactName: optionalText(120),
  contactEmail,
}

// The agency's own fields; also used to check each row of a CSV import.
export const agencyFieldsSchema = z.object(editableFields)

// Unknown keys (stage, activity, createdBy...) are dropped, so they can't be set this way.
export const createAgencySchema = z.object({
  ...editableFields,
  owner: ownerId.optional(), // only used when a lead sends it
})

export const updateAgencySchema = z
  .object(editableFields)
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, { error: 'Nothing to update' })

export const reassignOwnerSchema = z.object({ owner: ownerId })
