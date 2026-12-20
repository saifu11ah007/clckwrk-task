import { useState } from 'react'
import { emit } from '../../shared/events.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import { DueTag } from '../agencies/AgencyBits.jsx'
import { daysFromToday, isOverdue, toLocalInput, whenLabel } from '../agencies/format.js'

// One follow-up moment per agency: quick picks, any date and time (past allowed), or clear.
export default function FollowUpSection({ agency }) {
  const showToast = useToast()
  const [draft, setDraft] = useState(toLocalInput(agency.followUpAt))
  const [saving, setSaving] = useState(false)

  async function save(moment) {
    setSaving(true)
    try {
      const { agency: saved } = await agenciesApi.setFollowUp(agency.id, moment)
      emit('agency-updated', { agency: saved })
      setDraft(toLocalInput(saved.followUpAt))
      showToast(moment ? `Follow-up set for ${whenLabel(moment)}` : 'Follow-up cleared')
    } catch (err) {
      if (err.status !== 401) showToast(err.details?.[0]?.message ?? err.message)
    }
    setSaving(false)
  }

  let note = 'No follow-up set yet.'
  if (agency.followUpAt) {
    note = isOverdue(agency) ? `Was due ${whenLabel(agency.followUpAt)}` : `Due ${whenLabel(agency.followUpAt)}`
  }

  return (
    <div className="ot-section">
      <span className="ot-kicker">Follow-up</span>
      <div className="ot-row">
        <DueTag agency={agency} style={{ height: 30, fontSize: 13 }} />
        <span className="ot-help">{note}</span>
      </div>
      <div className="ot-row" style={{ gap: 8 }}>
        <button type="button" className="ot-btn" disabled={saving} onClick={() => save(daysFromToday(1, 10))}>Tomorrow 10:00</button>
        <button type="button" className="ot-btn" disabled={saving} onClick={() => save(daysFromToday(3, 10))}>In 3 days</button>
        <button type="button" className="ot-btn ot-btn--ghost" disabled={saving || !agency.followUpAt} onClick={() => save(null)}>Clear</button>
      </div>
      <form
        className="ot-row"
        style={{ gap: 8, alignItems: 'flex-end' }}
        onSubmit={(event) => {
          event.preventDefault()
          if (draft) save(new Date(draft))
        }}
      >
        <label className="ot-field" style={{ flex: '1 1 220px' }}>
          <span className="ot-label">Pick a date and time (past is allowed)</span>
          <input className="ot-input" type="datetime-local" value={draft} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <button type="submit" className="ot-btn ot-btn--ink ot-btn--md" disabled={saving || !draft}>Save</button>
      </form>
    </div>
  )
}
