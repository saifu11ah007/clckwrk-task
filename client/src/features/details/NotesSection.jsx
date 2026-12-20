import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import { idOf } from '../agencies/format.js'
import NoteCard from './NoteCard.jsx'

// Add a note (owner or any lead) and edit your own. Newest note first.
export default function NotesSection({ agency, onNotesChange }) {
  const { user } = useAuth()
  const showToast = useToast()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const notes = [...(agency.notes ?? [])].reverse()

  async function add(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const { note } = await agenciesApi.addNote(agency.id, draft)
      onNotesChange([...(agency.notes ?? []), note])
      setDraft('')
      showToast('Note added')
    } catch (err) {
      if (err.status !== 401) setError(err.details?.[0]?.message ?? err.message)
    }
    setSaving(false)
  }

  async function saveEdit(note, text) {
    const { note: saved } = await agenciesApi.editNote(agency.id, note.id, text)
    onNotesChange(agency.notes.map((n) => (n.id === saved.id ? saved : n)))
    showToast('Note updated')
  }

  return (
    <div className="ot-section">
      <span className="ot-kicker">Notes</span>
      <form onSubmit={add} className="ot-stack">
        <label className="ot-field">
          <span className="ot-label">Add a note</span>
          <textarea className="ot-textarea" style={{ minHeight: 80 }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="What happened, what is next" />
          {error && <span className="ot-field-error ot-shake">{error}</span>}
        </label>
        <button type="submit" className="ot-btn ot-btn--primary" style={{ alignSelf: 'flex-start' }} disabled={saving || !draft.trim()}>
          Add note
        </button>
      </form>
      {notes.length === 0 && <p className="ot-help">No notes yet.</p>}
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} canEdit={idOf(note.author) === user.id} onSave={saveEdit} />
      ))}
    </div>
  )
}
