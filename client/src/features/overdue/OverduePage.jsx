import { useCallback, useEffect, useState } from 'react'
import { useShell } from '../shell/ShellContext.jsx'
import { emit, on } from '../../shared/events.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import Loader from '../../shared/ui/Loader.jsx'
import Pager from '../../shared/ui/Pager.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import { daysFromToday } from '../agencies/format.js'
import OverdueRow from './OverdueRow.jsx'

// Active agencies whose follow-up time has passed, oldest first (the server decides).
export default function OverduePage() {
  const { openAgency } = useShell()
  const showToast = useToast()
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setError(null)
    agenciesApi.overdue(page).then(setResult).catch((err) => setError(err.message))
  }, [page])

  useEffect(() => {
    load()
    const names = ['agency-updated', 'agency-removed', 'agencies-reload']
    const stops = names.map((name) => on(name, (detail) => (detail?.optimistic ? null : load())))
    return () => stops.forEach((stop) => stop())
  }, [load])

  // If the last row of a later page is cleared, step back a page.
  useEffect(() => {
    if (result && result.agencies.length === 0 && page > 1) setPage(page - 1)
  }, [result, page])

  async function snooze(agency) {
    try {
      const { agency: saved } = await agenciesApi.setFollowUp(agency.id, daysFromToday(1, 10))
      emit('agency-updated', { agency: saved })
      showToast(`${saved.name}: follow-up moved to tomorrow 10:00`)
    } catch (err) {
      if (err.status !== 401) showToast(err.message)
    }
  }

  if (error) {
    return <div className="ot-alert ot-alert--error" role="alert"><div className="ot-alert-body"><span className="ot-alert-title">{error}</span></div></div>
  }
  if (!result) {
    return <div className="ot-row" style={{ color: 'var(--text-secondary)' }} aria-busy="true"><Loader /><span className="ot-mono">Loading overdue follow-ups</span></div>
  }
  if (result.total === 0) {
    return (
      <div className="ot-empty ot-pop" style={{ padding: '64px 24px', gap: 16 }}>
        <span className="ot-stamp" style={{ fontSize: 26, color: 'var(--text-primary)', background: 'var(--action-primary)' }}>All caught up</span>
        <span>No overdue follow-ups. Time to find new agencies.</span>
      </div>
    )
  }

  return (
    <div className="ot-stack" style={{ gap: 14 }}>
      {result.agencies.map((agency, i) => (
        <OverdueRow key={agency.id} agency={agency} delay={i * 50} onSnooze={snooze} onOpen={openAgency} />
      ))}
      <div className="ot-row ot-row--between" style={{ marginTop: 6 }}>
        <span className="ot-mono" style={{ color: 'var(--text-secondary)' }}>{result.total} overdue</span>
        <Pager page={result.page} totalPages={result.totalPages} onPage={setPage} />
      </div>
    </div>
  )
}
