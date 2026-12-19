import { Agency } from './agency.model.js'
import { ACTIVITY_TYPES } from './activity.schema.js'
import { findAgencyInScope } from './agency.access.js'
import { User, ROLES } from '../users/index.js'
import { HttpError } from '../../shared/httpError.js'

function invalidOwnerError() {
  return new HttpError(400, 'Invalid input', [
    { field: 'owner', message: 'Owner must be an associate or yourself' },
  ])
}

// A lead may give an agency to any associate or keep it themselves.
async function assertValidOwnerChoice(lead, ownerId) {
  if (ownerId === lead.id) return

  const target = await User.findById(ownerId)
  if (!target || target.role !== ROLES.ASSOCIATE) {
    throw invalidOwnerError()
  }
}

// Who owns a new agency: an associate always owns their own (any owner they send
// is ignored); a lead owns it unless they pick someone.
export async function chooseOwnerForNewAgency(user, requestedOwnerId) {
  if (user.role !== ROLES.LEAD || !requestedOwnerId) {
    return user.id
  }
  await assertValidOwnerChoice(user, requestedOwnerId)
  return requestedOwnerId
}

// Lead only (checked by the route). Owner and its activity entry are saved together.
export async function reassignAgency(lead, agencyId, newOwnerId) {
  const agency = await findAgencyInScope(lead, agencyId)
  await assertValidOwnerChoice(lead, newOwnerId)

  if (String(agency.owner) === newOwnerId) {
    return agency.populate('owner', 'name')
  }

  const updated = await Agency.findOneAndUpdate(
    // Matching the old owner means two leads can't overwrite each other's change.
    { _id: agency._id, owner: agency.owner },
    {
      $set: { owner: newOwnerId },
      $push: {
        activity: {
          type: ACTIVITY_TYPES.OWNER,
          by: lead.id,
          fromOwner: agency.owner,
          toOwner: newOwnerId,
        },
      },
    },
    { returnDocument: 'after' },
  )

  if (!updated) {
    throw new HttpError(409, 'Owner changed, please reload')
  }
  return updated.populate('owner', 'name')
}
