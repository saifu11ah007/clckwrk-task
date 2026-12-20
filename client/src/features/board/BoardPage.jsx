import { useState } from 'react'
import { useShell } from '../shell/ShellContext.jsx'
import { idOf, isOverdue } from '../agencies/format.js'
import OwnerFilter from '../agencies/OwnerFilter.jsx'
import { usePhone } from '../../shared/useMediaQuery.js'
import { useBoard } from './useBoard.js'
import BoardSkeleton from './BoardSkeleton.jsx'
import DesktopBoard from './DesktopBoard.jsx'
import PhoneBoard from './PhoneBoard.jsx'

// Home screen: the pipeline. Filters run in the browser because the whole board is loaded.
export default function BoardPage() {
  const { openAgency, query } = useShell()
  const { agencies, error, landedId, reload } = useBoard()
  const [onlyOverdue, setOnlyOverdue] = useState(false)
  const [owner, setOwner] = useState('all')
  const phone = usePhone()

  if (error) {
    return (
      <div className="ot-alert ot-alert--error" role="alert">
        <div className="ot-alert-body">
          <span className="ot-alert-title">{error}</span>
          <button type="button" className="ot-btn" style={{ alignSelf: 'flex-start', marginTop: 8 }} onClick={reload}>Try again</button>
        </div>
      </div>
    )
  }
  if (!agencies) return <BoardSkeleton />

  const search = query.trim().toLowerCase()
  const byOwner = agencies.filter((a) => owner === 'all' || idOf(a.owner) === owner)
  const overdueCount = byOwner.filter((a) => isOverdue(a)).length
  const shown = byOwner.filter(
    (a) => (!onlyOverdue || isOverdue(a)) && (!search || a.name.toLowerCase().includes(search)),
  )
  const Board = phone ? PhoneBoard : DesktopBoard

  return (
    <>
      <div className="ot-row ot-row--between ot-enter" style={{ marginBottom: 16 }}>
        <div className="ot-row">
          <button type="button" className="ot-chip" aria-pressed={onlyOverdue} onClick={() => setOnlyOverdue(!onlyOverdue)}>
            Overdue only <span className="ot-count">{overdueCount}</span>
          </button>
          <OwnerFilter value={owner} onChange={setOwner} compact={phone} />
        </div>
        <span className="ot-mono" style={{ color: 'var(--text-secondary)' }}>
          {shown.length} {shown.length === 1 ? 'agency' : 'agencies'}{search ? ` matching "${query.trim()}"` : ''}
        </span>
      </div>
      <Board agencies={shown} landedId={landedId} onOpen={openAgency} />
    </>
  )
}
