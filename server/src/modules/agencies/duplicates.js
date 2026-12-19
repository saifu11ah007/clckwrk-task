import { Agency } from './agency.model.js'
import { ROLES } from '../users/index.js'
import { HttpError } from '../../shared/httpError.js'

// The message depends on who is asking. An associate is never told who owns
// another agency; a lead sees everyone's agencies anyway, so the name is shown.
export function duplicateLabel(user, owner) {
  if (owner && String(owner._id) === user.id) return 'Already in your agencies'
  if (user.role === ROLES.LEAD && owner) return `Already owned by ${owner.name}`
  return 'Already owned by someone else'
}

// Throws 409 with the right label if another agency already uses this website key.
export async function assertWebsiteFree(user, websiteKey, ignoreAgencyId) {
  const filter = { websiteKey }
  if (ignoreAgencyId) filter._id = { $ne: ignoreAgencyId }

  const existing = await Agency.findOne(filter).populate('owner', 'name')
  if (existing) {
    throw new HttpError(409, duplicateLabel(user, existing.owner))
  }
}

// MongoDB's error code when a unique index refuses a write.
export function isDuplicateKeyError(err) {
  return err?.code === 11000
}

// Runs a write. If two requests raced and the unique index refused this one,
// the error is turned into the same labelled 409 as the normal check.
export async function saveUnlessDuplicate(user, websiteKey, ignoreAgencyId, write) {
  try {
    return await write()
  } catch (err) {
    if (!isDuplicateKeyError(err)) throw err
    await assertWebsiteFree(user, websiteKey, ignoreAgencyId)
    throw new HttpError(409, 'Already in the tracker')
  }
}
