import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import Dialog from '../../shared/ui/Dialog.jsx'
import Loader from '../../shared/ui/Loader.jsx'
import { emit } from '../../shared/events.js'
import { fieldErrors } from '../../shared/api.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import AgencyFields from './AgencyFields.jsx'
import { checkForm, formValues, toBody } from './agencyForm.js'

// New agency. A duplicate website comes back as 409 and is shown under Website,
// e.g. "Already in your agencies" or "Already owned by someone else".
export default function AddAgencyDialog({ onClose }) {
  const { isLead } = useAuth()
  const showToast = useToast()
  const [values, setValues] = useState(formValues())
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const local = checkForm(values)
    setErrors(local)
    if (Object.keys(local).length) return

    setSaving(true)
    try {
      const { agency } = await agenciesApi.create(toBody(values, isLead))
      emit('agency-created', { agency })
      emit('agency-updated', { agency, landed: true })
      showToast(`Added ${agency.name}. It starts in Found.`)
      onClose()
    } catch (err) {
      if (err.status === 409) setErrors({ website: err.message })
      else if (err.status === 400) setErrors(fieldErrors(err))
      else if (err.status !== 401) setErrors({ name: err.message })
      setSaving(false)
    }
  }

  return (
    <Dialog as="form" label="Add an agency" onClose={onClose} onSubmit={submit} noValidate style={{ maxWidth: 600, maxHeight: '92vh', overflow: 'auto' }}>
      <div className="ot-row ot-row--between" style={{ gap: 12 }}>
        <h2 className="ot-dialog-title">Add an agency</h2>
        <span className="ot-hand ot-hand--sm">starts in Found</span>
      </div>
      <AgencyFields values={values} errors={errors} onChange={setValues} showOwner={isLead} />
      <p className="ot-help">Websites are compared after cleaning, so https://www.Studio.com/ and studio.com are the same agency.</p>
      <div className="ot-dialog-actions">
        <button type="button" className="ot-btn ot-btn--ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="ot-btn ot-btn--primary ot-btn--md" aria-busy={saving} disabled={saving}>
          {saving ? <><Loader />Saving</> : 'Save agency'}
        </button>
      </div>
    </Dialog>
  )
}
