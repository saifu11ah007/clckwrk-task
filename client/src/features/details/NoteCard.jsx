import { useState } from 'react'
import { ago, whenLabel } from '../agencies/format.js'

// One note. Only its author sees Edit; earlier texts stay listed with who and when.
export default function NoteCard({ note, canEdit, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(note.text)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const versions = note.versions ?? []

  async function save() {
    setSaving(true)
    setError(null)
    try {
      await onSave(note, draft)
      setEditing(false)
    } catch (err) {
      setError(err.details?.[0]?.message ?? err.message)
    }
    setSaving(false)
  }

  return (
    <div className="ot-card" style={{ padding: '14px 16px', gap: 8 }}>
      <div className="ot-row ot-row--between" style={{ gap: 8 }}>
        <span style={{ fontWeight: 700, fontSize: 14 }}>
          {note.author?.name ?? 'Someone'}{' '}
          <span className="ot-mono" style={{ fontWeight: 400, color: 'var(--text-secondary)' }} title={whenLabel(note.createdAt)}>
            {ago(note.createdAt)}
          </span>
        </span>
        <span className="ot-row" style={{ gap: 6 }}>
          {note.edited && <span className="ot-badge">edited</span>}
          {canEdit && !editing && (
            <button type="button" className="ot-btn ot-btn--ghost" style={{ height: 28, padding: '0 6px', fontSize: 13 }} onClick={() => setEditing(true)}>
              Edit
            </button>
          )}
        </span>
      </div>
      {!editing && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{note.text}</p>}
      {editing && (
        <>
          <textarea className="ot-textarea" style={{ minHeight: 70 }} aria-label="Edit note" value={draft} onChange={(e) => setDraft(e.target.value)} />
          {error && <span className="ot-field-error ot-shake">{error}</span>}
          <div className="ot-row" style={{ gap: 8 }}>
            <button type="button" className="ot-btn ot-btn--ink" disabled={saving} onClick={save}>Save</button>
            <button type="button" className="ot-btn ot-btn--ghost" onClick={() => { setEditing(false); setDraft(note.text) }}>Cancel</button>
          </div>
          <p className="ot-help" style={{ fontSize: 13 }}>The earlier text is kept with who and when.</p>
        </>
      )}
      {versions.length > 0 && (
        <details>
          <summary className="ot-help" style={{ fontSize: 13, cursor: 'pointer' }}>Earlier versions ({versions.length})</summary>
          <ul className="ot-earlier">
            {[...versions].reverse().map((v, i) => (
              <li key={i}>"{v.text}", replaced by {v.editedBy?.name ?? 'someone'} {ago(v.editedAt)}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
