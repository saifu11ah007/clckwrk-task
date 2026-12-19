import { Agency, toWebsiteKey, ACTIVITY_TYPES, FIRST_STAGE } from '../../src/modules/agencies/index.js'

let counter = 0

// Puts an agency straight into the database, owned by the given user.
// Each call gets a different website unless one is passed in.
export async function insertAgency(owner, overrides = {}) {
  counter += 1
  const website = overrides.website ?? `agency${counter}.example.com`

  const agency = await Agency.create({
    name: `Agency ${counter}`,
    ...overrides,
    website,
    websiteKey: toWebsiteKey(website),
    owner: owner.id,
    createdBy: owner.id,
    activity: [{ type: ACTIVITY_TYPES.CREATED, by: owner.id, toStage: FIRST_STAGE }],
  })
  return { ...agency.toJSON(), id: String(agency._id) }
}

// Reads an agency fresh from the database, including its activity.
export function readAgency(id) {
  return Agency.findById(id).select('+activity').lean()
}
