import { useEffect, useState } from 'react'
import { useShell } from '../shell/ShellContext.jsx'
import { STAGES, STAGE_LABEL } from '../agencies/stages.js'
import OwnerFilter from '../agencies/OwnerFilter.jsx'
import { usePhone } from '../../shared/useMediaQuery.js'
import EmptyState from '../../shared/ui/EmptyState.jsx'
import Loader from '../../shared/ui/Loader.jsx'
import Pager from '../../shared/ui/Pager.jsx'
import { useAgencyList } from './useAgencyList.js'
import AgencyTable from './AgencyTable.jsx'
import AgencyCardList from './AgencyCardList.jsx'

// All agencies the user may see: name search (top bar), stage chips, owner filter for leads.
export default function AgenciesPage() {
  const { openAgency, query } = useShell()
  const [stage, setStage] = useState('')
  const [owner, setOwner] = useState('all')
  const [page, setPage] = useState(1)
  const phone = usePhone()
  const { result, error, loading } = useAgencyList({ q: query, stage, owner, page })

  useEffect(() => setPage(1), [query, stage, owner]) // a new search starts at page 1

  const agencies = result?.agencies ?? []
  const List = phone ? AgencyCardList : AgencyTable

  return (
    <>
      <div className="ot-row ot-row--between ot-enter" style={{ marginBottom: 16 }}>
        <div className="ot-row" style={{ gap: 8 }} role="group" aria-label="Stage">
          {['', ...STAGES].map((value) => (
            <button key={value || 'all'} type="button" className="ot-chip" aria-pressed={stage === value} onClick={() => setStage(value)}>
              {value ? STAGE_LABEL[value] : 'All stages'}
            </button>
          ))}
        </div>
        <OwnerFilter value={owner} onChange={setOwner} compact={phone} />
      </div>
      {error && (
        <div className="ot-alert ot-alert--error" role="alert" style={{ marginBottom: 16 }}>
          <div className="ot-alert-body"><span className="ot-alert-title">{error}</span></div>
        </div>
      )}
      {!result && loading && (
        <div className="ot-row" style={{ color: 'var(--text-secondary)' }} aria-busy="true">
          <Loader /><span className="ot-mono">Loading agencies</span>
        </div>
      )}
      {result && <List agencies={agencies} onOpen={openAgency} />}
      {result && agencies.length === 0 && (
        <EmptyState note="nothing matches" style={{ marginTop: 16 }}>Try another name or stage.</EmptyState>
      )}
      {result && (
        <div className="ot-row ot-row--between" style={{ gap: 12, marginTop: 18 }}>
          <span className="ot-mono" style={{ color: 'var(--text-secondary)' }}>
            {result.total} {result.total === 1 ? 'agency' : 'agencies'}{loading ? ', updating' : ''}
          </span>
          <Pager page={result.page} totalPages={result.totalPages} onPage={setPage} note="20 per page" />
        </div>
      )}
    </>
  )
}
