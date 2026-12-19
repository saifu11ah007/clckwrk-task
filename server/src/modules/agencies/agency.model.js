import mongoose from 'mongoose'
import { STAGES, FIRST_STAGE } from './stages.js'
import { activitySchema } from './activity.schema.js'

const { ObjectId } = mongoose.Schema.Types

const agencySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    website: { type: String, required: true, trim: true },
    // The unique index makes the database itself refuse a duplicate website.
    websiteKey: { type: String, required: true, unique: true },
    country: { type: String, default: null },
    contactName: { type: String, default: null, trim: true },
    contactEmail: { type: String, default: null, trim: true, lowercase: true },
    owner: { type: ObjectId, ref: 'User', required: true },
    createdBy: { type: ObjectId, ref: 'User', required: true },
    stage: { type: String, enum: STAGES, default: FIRST_STAGE },
    // Only loaded when asked for with .select('+activity').
    activity: { type: [activitySchema], default: [], select: false },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(doc, ret) {
        ret.id = String(ret._id)
        delete ret._id
        delete ret.websiteKey
        delete ret.activity
        return ret
      },
    },
  },
)

agencySchema.index({ owner: 1, stage: 1 })

export const Agency = mongoose.model('Agency', agencySchema)
