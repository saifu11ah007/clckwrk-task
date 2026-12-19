import { ACTIVITY_TYPES } from './activity.schema.js'
import { findAgencyInScope } from './agency.access.js'
import { paginate } from '../../shared/pagination.js'

export const ACTIVITY_PAGE_SIZE = 10

function person(user) {
  return user ? { id: String(user._id), name: user.name } : null
}

function toActivityEntry(entry) {
  const result = { type: entry.type, by: person(entry.by), at: entry.at }

  if (entry.type === ACTIVITY_TYPES.OWNER) {
    result.fromOwner = person(entry.fromOwner)
    result.toOwner = person(entry.toOwner)
  } else if (entry.type === ACTIVITY_TYPES.UPDATED) {
    result.changes = entry.changes.map(({ field, from, to }) => ({ field, from, to }))
  } else {
    result.fromStage = entry.fromStage ?? null // null on creation: none -> found
    result.toStage = entry.toStage
  }
  return result
}

// The agency's timeline, newest first, one page at a time.
export async function listActivity(user, agencyId, page) {
  const agency = await findAgencyInScope(user, agencyId, '+activity')
  await agency.populate([
    { path: 'activity.by', select: 'name' },
    { path: 'activity.fromOwner', select: 'name' },
    { path: 'activity.toOwner', select: 'name' },
  ])

  const newestFirst = [...agency.activity].reverse().map(toActivityEntry)
  const { items, ...paging } = paginate(newestFirst, page, ACTIVITY_PAGE_SIZE)
  return { activity: items, ...paging }
}
