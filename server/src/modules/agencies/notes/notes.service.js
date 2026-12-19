import mongoose from 'mongoose'
import { Agency } from '../agency.model.js'
import { findAgencyInScope } from '../agency.access.js'
import { HttpError } from '../../../shared/httpError.js'
import { isValidObjectId } from '../../../shared/objectId.js'

// Fills in the names of note authors and of whoever made earlier versions.
export function populateNotes(agency) {
  return agency.populate([
    { path: 'notes.author', select: 'name' },
    { path: 'notes.versions.editedBy', select: 'name' },
  ])
}

async function readNote(agency, noteId) {
  if (!agency) throw new HttpError(404, 'Not found') // deleted a moment ago
  await populateNotes(agency)
  return agency.notes.id(noteId)
}

// The owner or any lead may add a note (the scope check decides). FR-5.1
export async function addNote(user, agencyId, text) {
  const agency = await findAgencyInScope(user, agencyId)
  const noteId = new mongoose.Types.ObjectId()

  const updated = await Agency.findByIdAndUpdate(
    agency._id,
    { $push: { notes: { _id: noteId, text, author: user.id } } },
    { returnDocument: 'after' },
  ).select('+notes')

  return readNote(updated, noteId)
}

// Only the author may edit; the old text is kept in versions. FR-5.2
export async function editNote(user, agencyId, noteId, text) {
  const agency = await findAgencyInScope(user, agencyId, '+notes')
  const note = isValidObjectId(noteId) ? agency.notes.id(noteId) : null

  if (!note) throw new HttpError(404, 'Not found')
  if (String(note.author) !== user.id) {
    throw new HttpError(403, 'Only the author can edit this note')
  }
  if (note.text === text) return readNote(agency, noteId) // nothing changed

  const now = new Date()
  const updated = await Agency.findOneAndUpdate(
    // Only matches if the note still has the text the author started from.
    { _id: agency._id, notes: { $elemMatch: { _id: note._id, text: note.text } } },
    {
      $set: { 'notes.$.text': text, 'notes.$.editedAt': now },
      $push: { 'notes.$.versions': { text: note.text, editedBy: user.id, editedAt: now } },
    },
    { returnDocument: 'after' },
  ).select('+notes')

  // Edited in another tab or deleted meanwhile: write nothing.
  if (!updated) throw new HttpError(409, 'Note changed, please reload')
  return readNote(updated, noteId)
}
