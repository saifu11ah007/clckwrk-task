import { addNote, editNote } from './notes.service.js'

export async function createNote(req, res) {
  const note = await addNote(req.user, req.params.id, req.body.text)
  res.status(201).json({ note })
}

export async function updateNote(req, res) {
  const note = await editNote(req.user, req.params.id, req.params.noteId, req.body.text)
  res.json({ note })
}
