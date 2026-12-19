import mongoose from 'mongoose'
import { STAGES } from './stages.js'

const { ObjectId } = mongoose.Schema.Types

export const ACTIVITY_TYPES = Object.freeze({
  CREATED: 'created',
  UPDATED: 'updated',
  STAGE: 'stage',
  OWNER: 'owner',
})

// One edited field inside an "updated" entry.
const fieldChangeSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    from: { type: String, default: null },
    to: { type: String, default: null },
  },
  { _id: false },
)

// One entry in an agency's timeline:
// - created: none -> found (toStage)
// - updated: the fields that changed (changes)
// - stage:   fromStage -> toStage
// - owner:   fromOwner -> toOwner
export const activitySchema = new mongoose.Schema(
  {
    type: { type: String, enum: Object.values(ACTIVITY_TYPES), required: true },
    by: { type: ObjectId, ref: 'User', required: true },
    fromStage: { type: String, enum: STAGES },
    toStage: { type: String, enum: STAGES },
    fromOwner: { type: ObjectId, ref: 'User' },
    toOwner: { type: ObjectId, ref: 'User' },
    // undefined by default, so other entry types don't store an empty list
    changes: { type: [fieldChangeSchema], default: undefined },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
)
