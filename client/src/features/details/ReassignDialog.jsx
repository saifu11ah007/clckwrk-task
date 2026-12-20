import { useState } from 'react'
import Dialog from '../../shared/ui/Dialog.jsx'
import Loader from '../../shared/ui/Loader.jsx'
import { emit } from '../../shared/events.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import { idOf } from '../agencies/format.js'
import { useLookups } from '../agencies/LookupsContext.jsx'

// Lead only: give the agency to an associate or take it yourself.
export default function ReassignDialog({ agency, onClose }) {
  const { ownerChoices } = useLookups()
  const showToast = useToast()
  const [picked, setPicked] = useState(idOf(agency.owner))
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function confirm() {
    setSaving(true)
    try {
      const { agency: saved } = await agenciesApi.reassign(agency.id, picked)
      emit('agency-updated', { agency: saved, refresh: true })
      showToast(`${saved.name} now belongs to ${saved.owner?.name}`)
      onClose()
    } catch (err) {
      setError(err.details?.[0]?.message ?? err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog label="Reassign" onClose={onClose}>
      <h2 className="ot-dialog-title">Reassign {agency.name}</h2>
      <p className="ot-help">Now owned by {agency.owner?.name}. The change goes into the activity timeline.</p>
      <div className="ot-stack" style={{ gap: 8 }}>
        {ownerChoices.map((person) => (
          <button key={person.id} type="button" className="ot-chip" aria-pressed={picked === person.id} onClick={() => setPicked(person.id)} style={{ height: 44, justifyContent: 'space-between', borderRadius: 8 }}>
            <span>{person.name}</span>
            <span className="ot-mono" style={{ fontSize: 12 }}>{person.role}</span>
          </button>
        ))}
      </div>
      {error && <span className="ot-field-error ot-shake">{error}</span>}
      <div className="ot-dialog-actions">
        <button type="button" className="ot-btn ot-btn--ghost" onClick={onClose}>Cancel</button>
        <button type="button" className="ot-btn ot-btn--primary ot-btn--md" onClick={confirm} disabled={saving || picked === idOf(agency.owner)} aria-busy={saving}>
          {saving ? <><Loader />Saving</> : 'Reassign'}
        </button>
      </div>
    </Dialog>
  )
}
