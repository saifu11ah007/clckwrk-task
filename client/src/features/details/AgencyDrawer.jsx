import { useEffect, useState } from 'react'
import Loader from '../../shared/ui/Loader.jsx'
import { StageBadge } from '../agencies/AgencyBits.jsx'
import { useAgencyDetail } from './useAgencyDetail.js'
import DetailsFields from './DetailsFields.jsx'
import StageSection from './StageSection.jsx'
import FollowUpSection from './FollowUpSection.jsx'
import NotesSection from './NotesSection.jsx'
import ActivitySection from './ActivitySection.jsx'
import ReassignDialog from './ReassignDialog.jsx'
import EditAgencyDialog from './EditAgencyDialog.jsx'
import DeleteDialog from './DeleteDialog.jsx'

const CLOSE_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6 L18 18 M18 6 L6 18" className="ot-doodle-stroke" style={{ strokeWidth: 2 }} />
  </svg>
)

// Everything about one agency, sliding in from the right (full screen on phones).
export default function AgencyDrawer({ id, onClose }) {
  const { agency, setAgency, error, activity, loadOlder } = useAgencyDetail(id)
  const [dialog, setDialog] = useState(null) // 'reassign' | 'edit' | 'delete'

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !dialog) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, onClose])

  return (
    <>
      <button type="button" aria-label="Close details" className="ot-fade" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 40, border: 0, padding: 0, background: 'var(--scrim)', cursor: 'default' }} />
      <aside className="ot-drawer ot-drawer-panel" role="dialog" aria-label={agency?.name ?? 'Agency details'}>
        {!agency && !error && (
          <div className="ot-row" style={{ color: 'var(--text-secondary)' }} aria-busy="true">
            <Loader />
            <span className="ot-mono">Loading details</span>
          </div>
        )}
        {error && (
          <div className="ot-alert ot-alert--error" role="alert">
            <div className="ot-alert-body">
              <span className="ot-alert-title">{error.status === 404 ? 'This agency is gone or not yours' : error.message}</span>
            </div>
          </div>
        )}
        {agency && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <StageBadge stage={agency.stage} style={{ alignSelf: 'flex-start' }} />
                <h2 className="ot-display" style={{ fontSize: 34, lineHeight: 1.05, overflowWrap: 'anywhere' }}>{agency.name}</h2>
                <span className="ot-mono" style={{ color: 'var(--text-secondary)', overflowWrap: 'anywhere' }}>{agency.website}</span>
              </div>
              <button type="button" className="ot-iconbtn" aria-label="Close" onClick={onClose}>{CLOSE_ICON}</button>
            </div>
            {agency.stage === 'client' && (
              <span className="ot-stamp" style={{ alignSelf: 'flex-start', color: 'var(--text-primary)', background: 'var(--action-primary)' }}>Client</span>
            )}
            <DetailsFields agency={agency} onReassign={() => setDialog('reassign')} />
            <StageSection agency={agency} />
            <FollowUpSection key={agency.followUpAt ?? 'none'} agency={agency} />
            <NotesSection agency={agency} onNotesChange={(notes) => setAgency({ ...agency, notes })} />
            <ActivitySection activity={activity} onLoadOlder={loadOlder} />
            <div className="ot-row" style={{ borderTop: '1.5px solid var(--border-subtle)', paddingTop: 18 }}>
              <button type="button" className="ot-btn" onClick={() => setDialog('edit')}>Edit details</button>
              <button type="button" className="ot-btn ot-btn--ghost" style={{ color: 'var(--error-text)' }} onClick={() => setDialog('delete')}>Delete agency</button>
            </div>
          </>
        )}
      </aside>
      {dialog === 'reassign' && <ReassignDialog agency={agency} onClose={() => setDialog(null)} />}
      {dialog === 'edit' && <EditAgencyDialog agency={agency} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <DeleteDialog agency={agency} onClose={() => setDialog(null)} onDeleted={onClose} />}
    </>
  )
}
