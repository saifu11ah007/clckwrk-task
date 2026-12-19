import { Agency } from './agency.model.js'
import { ACTIVITY_TYPES } from './activity.schema.js'
import { FIRST_STAGE } from './stages.js'
import { toWebsiteKey } from './websiteKey.js'
import { findAgencyInScope } from './agency.access.js'
import { assertWebsiteFree, saveUnlessDuplicate } from './duplicates.js'
import { chooseOwnerForNewAgency } from './owner.service.js'
import { findFieldChanges, toUpdateFields } from './fieldChanges.js'
import { populateNotes } from './notes/notes.service.js'

function withOwnerName(agency) {
  return agency.populate('owner', 'name')
}

export async function createAgency(user, input) {
  const { owner: requestedOwner, ...fields } = input
  const owner = await chooseOwnerForNewAgency(user, requestedOwner)
  const websiteKey = toWebsiteKey(fields.website)

  await assertWebsiteFree(user, websiteKey)

  const agency = await saveUnlessDuplicate(user, websiteKey, null, () =>
    Agency.create({
      ...fields,
      websiteKey,
      owner,
      createdBy: user.id,
      activity: [{ type: ACTIVITY_TYPES.CREATED, by: user.id, toStage: FIRST_STAGE }],
    }),
  )
  return withOwnerName(agency)
}

// The single-agency view is the only one that includes notes.
export async function getAgency(user, agencyId) {
  const agency = await findAgencyInScope(user, agencyId, '+notes')
  await populateNotes(agency)
  return withOwnerName(agency)
}

// Saves only the fields that really changed, together with one "updated"
// activity entry listing them, in a single database write.
export async function updateAgency(user, agencyId, edits) {
  const agency = await findAgencyInScope(user, agencyId)
  const changes = findFieldChanges(agency, edits)

  if (changes.length === 0) {
    return withOwnerName(agency)
  }

  const fields = toUpdateFields(changes)
  if (fields.website !== undefined) {
    fields.websiteKey = toWebsiteKey(fields.website)
    await assertWebsiteFree(user, fields.websiteKey, agency._id)
  }

  const updated = await saveUnlessDuplicate(user, fields.websiteKey, agency._id, () =>
    Agency.findByIdAndUpdate(
      agency._id,
      {
        $set: fields,
        $push: { activity: { type: ACTIVITY_TYPES.UPDATED, by: user.id, changes } },
      },
      { returnDocument: 'after' },
    ),
  )
  return withOwnerName(updated)
}

// Removes the agency for good, with its notes and history.
export async function deleteAgency(user, agencyId) {
  const agency = await findAgencyInScope(user, agencyId)
  await agency.deleteOne()
}
