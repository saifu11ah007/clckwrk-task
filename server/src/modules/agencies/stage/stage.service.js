import { Agency } from '../agency.model.js'
import { ACTIVITY_TYPES } from '../activity.schema.js'
import { findAgencyInScope } from '../agency.access.js'
import { HttpError } from '../../../shared/httpError.js'

function withOwnerName(agency) {
  return agency.populate('owner', 'name')
}

// Moves an agency to another stage. Any stage may move to any other (D-06).
// The new stage and its activity entry are saved in one write (T-03).
export async function changeStage(user, agencyId, { from, to }) {
  // Not yours, missing or a malformed id: 404, same as every other agency route.
  const agency = await findAgencyInScope(user, agencyId)

  // Already in that stage: nothing to change, nothing to record (FR-4.5).
  if (agency.stage === to) {
    return withOwnerName(agency)
  }

  const updated = await Agency.findOneAndUpdate(
    // Only matches if the stage is still the one the user saw.
    { _id: agency._id, stage: from },
    {
      $set: { stage: to },
      $push: {
        activity: { type: ACTIVITY_TYPES.STAGE, by: user.id, fromStage: from, toStage: to },
      },
    },
    { returnDocument: 'after' },
  )

  // Someone else moved it first: refuse and write nothing (FR-4.7).
  if (!updated) {
    throw new HttpError(409, 'Stage changed, please reload')
  }
  return withOwnerName(updated)
}
