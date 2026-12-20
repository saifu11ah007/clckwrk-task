import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { emit } from '../../shared/events.js'
import Loader from '../../shared/ui/Loader.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import { firstName } from '../agencies/format.js'
import { useLookups } from '../agencies/LookupsContext.jsx'
import Dropzone from './Dropzone.jsx'
import ImportSteps from './ImportSteps.jsx'
import ImportResult from './ImportResult.jsx'

// Upload a CSV; the server checks every row and answers with added / skipped counts.
export default function ImportPage() {
  const { user, isLead } = useAuth()
  const { ownerChoices } = useLookups()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [owner, setOwner] = useState(user.id)
  const [state, setState] = useState({ step: 'idle' }) // idle | sending | done | failed

  async function send() {
    setState({ step: 'sending' })
    try {
      const result = await agenciesApi.importCsv(file, isLead ? owner : undefined)
      setState({ step: 'done', result })
      if (result.added > 0) emit('agencies-reload')
    } catch (err) {
      setState({ step: 'failed', message: err.message })
    }
  }

  // Me first, then the associates.
  const owners = [...ownerChoices].sort((a, b) => (a.id === user.id ? -1 : b.id === user.id ? 1 : 0))
  const ownerName = ownerChoices.find((p) => p.id === owner)?.name ?? user.name
  const again = () => {
    setFile(null)
    setState({ step: 'idle' })
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
      <div className="ot-enter ot-stack" style={{ flex: '1 1 340px', gap: 16 }}>
        <Dropzone file={file} onFile={(f) => { setFile(f); setState({ step: 'idle' }) }} />
        {isLead ? (
          <div className="ot-field">
            <span className="ot-label">Owner for every row in the file</span>
            <div className="ot-segmented" role="group" aria-label="Owner for the file" style={{ flexWrap: 'wrap' }}>
              {owners.map((p) => (
                <button key={p.id} type="button" className="ot-segment" aria-pressed={owner === p.id} onClick={() => setOwner(p.id)}>
                  {p.id === user.id ? 'Me' : firstName(p.name)}
                </button>
              ))}
            </div>
            <p className="ot-help">One owner for the whole file. There is no owner column.</p>
          </div>
        ) : (
          <p className="ot-help">Every row you import is owned by you.</p>
        )}
        <button type="button" className="ot-btn ot-btn--primary ot-btn--md" style={{ alignSelf: 'flex-start' }} disabled={!file || state.step === 'sending'} onClick={send}>
          {state.step === 'sending' ? <><Loader />Importing</> : 'Import file'}
        </button>
      </div>
      <div className="ot-enter" style={{ flex: '1.5 1 460px', minWidth: 0, animationDelay: '80ms' }}>
        {state.step === 'idle' && <ImportSteps />}
        {state.step === 'sending' && (
          <div className="ot-card ot-card--raised ot-pop" style={{ gap: 16 }} aria-busy="true">
            <div className="ot-row" style={{ gap: 12 }}>
              <Loader large />
              <span className="ot-display" style={{ fontSize: 22 }}>Checking {file.name}</span>
            </div>
            <div className="ot-progress ot-progress--busy"><div className="ot-progress-fill" style={{ width: '60%' }}></div></div>
            <span className="ot-mono" style={{ color: 'var(--text-secondary)' }}>Reading rows, checking fields and duplicates</span>
          </div>
        )}
        {state.step === 'failed' && (
          <div className="ot-alert ot-alert--error ot-shake" role="alert">
            <div className="ot-alert-body">
              <span className="ot-alert-title">{state.message}</span>
              <span className="ot-alert-text">Nothing was imported. Fix the file and try again.</span>
            </div>
          </div>
        )}
        {state.step === 'done' && (
          <ImportResult result={state.result} ownerName={isLead ? ownerName : 'you'} onBoard={() => navigate('/')} onAgain={again} />
        )}
      </div>
    </div>
  )
}
