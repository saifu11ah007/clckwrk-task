import { Agency } from '../agency.model.js'
import { findAgencyInScope } from '../agency.access.js'
import { HttpError } from '../../../shared/httpError.js'

function sameMoment(a, b) {
  return (a ? a.getTime() : null) === (b ? b.getTime() : null)
}

// Sets, changes or clears (null) the one follow-up of an agency. FR-5.3
export async function setFollowUp(user, agencyId, followUpAt) {
  const agency = await findAgencyInScope(user, agencyId)

  if (sameMoment(agency.followUpAt, followUpAt)) {
    return agency.populate('owner', 'name')
  }

  const updated = await Agency.findByIdAndUpdate(
    agency._id,
    { $set: { followUpAt } },
    { returnDocument: 'after' },
  )
  if (!updated) throw new HttpError(404, 'Not found') // deleted a moment ago
  return updated.populate('owner', 'name')
}
