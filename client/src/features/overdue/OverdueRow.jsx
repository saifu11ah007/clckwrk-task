import { useState } from 'react'
import { OwnerAvatar, StageBadge } from '../agencies/AgencyBits.jsx'
import { dueInfo, whenLabel } from '../agencies/format.js'

// One overdue agency: how late, what it is, who owns it, and two quick actions.
export default function OverdueRow({ agency, delay, onSnooze, onOpen }) {
  const [busy, setBusy] = useState(false)

  async function snooze() {
    setBusy(true)
    await onSnooze(agency)
    setBusy(false)
  }

  return (
    <div className="ot-card ot-enter" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: '14px 18px', padding: '16px 20px', boxShadow: 'var(--shadow-sm)', animationDelay: `${delay}ms` }}>
      <span className="ot-due ot-due--overdue" style={{ height: 30, fontSize: 13 }}>{dueInfo(agency).label}</span>
      <div style={{ flex: '1 1 240px', minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>{agency.name}</div>
        <div className="ot-mono" style={{ color: 'var(--text-secondary)', overflowWrap: 'anywhere' }}>
          {agency.website}, was due {whenLabel(agency.followUpAt)}
        </div>
      </div>
      <StageBadge stage={agency.stage} />
      <OwnerAvatar owner={agency.owner} />
      <button type="button" className="ot-btn" onClick={snooze} disabled={busy}>Tomorrow 10:00</button>
      <button type="button" className="ot-btn ot-btn--primary" onClick={() => onOpen(agency.id)}>Open</button>
    </div>
  )
}
