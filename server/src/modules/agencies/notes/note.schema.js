import mongoose from 'mongoose'

const { ObjectId } = mongoose.Schema.Types

// An earlier text of a note, kept when the author edits it (D-11).
const versionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    editedBy: { type: ObjectId, ref: 'User', required: true },
    editedAt: { type: Date, required: true },
  },
  { _id: false },
)

// One note on an agency. Only its author can edit it; the old text moves to versions.
export const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    author: { type: ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
    editedAt: { type: Date, default: null },
    versions: { type: [versionSchema], default: [] },
  },
  {
    toJSON: {
      transform(doc, ret) {
        ret.id = String(ret._id)
        delete ret._id
        ret.edited = Boolean(ret.editedAt) // the UI shows "edited" when true
        return ret
      },
    },
  },
)
