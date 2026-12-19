import mongoose from 'mongoose'
import { toWebsiteKey, ACTIVITY_TYPES, FIRST_STAGE } from '../../src/modules/agencies/index.js'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

// Notes written at `at`; each earlier text was replaced an hour after the one before.
function buildNotes(specs, users, at) {
  return (specs ?? []).map((spec, index) => {
    const author = users[spec.by]._id
    const createdAt = new Date(at + index * HOUR)
    const texts = [...(spec.earlier ?? []), spec.text]
    const versions = texts.slice(0, -1).map((text, i) => ({
      text,
      editedBy: author,
      editedAt: new Date(createdAt.getTime() + (i + 1) * HOUR),
    }))
    const editedAt = versions.length ? versions[versions.length - 1].editedAt : null
    return { _id: new mongoose.Types.ObjectId(), text: spec.text, author, createdAt, editedAt, versions }
  })
}

// Turns one entry of agencyData into a full agency document with a believable
// history: created, then each stage move spread out over the days since.
export function buildAgency(spec, users, now) {
  const firstOwner = users[spec.reassignedFrom ?? spec.owner]
  const creator = users[spec.createdBy ?? spec.reassignedFrom ?? spec.owner]
  const createdAt = now - spec.daysAgo * DAY
  const step = (spec.daysAgo * DAY) / (spec.moves.length + 2)

  const activity = [{ type: ACTIVITY_TYPES.CREATED, by: creator._id, toStage: FIRST_STAGE, at: new Date(createdAt) }]
  let stage = FIRST_STAGE
  let at = createdAt
  for (const next of spec.moves) {
    at += step
    activity.push({ type: ACTIVITY_TYPES.STAGE, by: firstOwner._id, fromStage: stage, toStage: next, at: new Date(at) })
    stage = next
  }

  if (spec.reassignedFrom) {
    at += step / 2
    activity.push({ type: ACTIVITY_TYPES.OWNER, by: users.hina._id, fromOwner: firstOwner._id, toOwner: users[spec.owner]._id, at: new Date(at) })
  }

  return {
    name: spec.name,
    website: spec.website,
    websiteKey: toWebsiteKey(spec.website),
    country: spec.country,
    contactName: spec.contactName,
    contactEmail: spec.contactEmail,
    owner: users[spec.owner]._id,
    createdBy: creator._id,
    stage,
    followUpAt: spec.followUpHours === null ? null : new Date(now + spec.followUpHours * HOUR),
    activity,
    notes: buildNotes(spec.notes, users, createdAt + step / 2),
    createdAt: new Date(createdAt),
    updatedAt: new Date(at),
  }
}
