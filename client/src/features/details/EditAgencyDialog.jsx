import { useState } from 'react'
import Dialog from '../../shared/ui/Dialog.jsx'
import Loader from '../../shared/ui/Loader.jsx'
import { emit } from '../../shared/events.js'
import { fieldErrors } from '../../shared/api.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'
import AgencyFields from '../add/AgencyFields.jsx'
import { checkForm, formValues, toBody } from '../add/agencyForm.js'

// Edit name, website, contact and country. The server saves only what changed
// and adds one "Edited ..." entry to the timeline.
export default function EditAgencyDialog({ agency, onClose }) {
  const showToast = useToast()
  const [values, setValues] = useState(formValues(agency))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const local = checkForm(values)
    setErrors(local)
    if (Object.keys(local).length) return

    setSaving(true)
    try {
      const { agency: saved } = await agenciesApi.update(agency.id, toBody(values, false))
      emit('agency-updated', { agency: saved, refresh: true })
      showToast(`Saved ${saved.name}`)
      onClose()
    } catch (err) {
      if (err.status === 409) setErrors({ website: err.message })
      else if (err.status === 400) setErrors(fieldErrors(err))
      else if (err.status !== 401) setErrors({ name: err.message })
      setSaving(false)
    }
  }

  return (
    <Dialog as="form" label={`Edit ${agency.name}`} onClose={onClose} onSubmit={submit} noValidate style={{ maxWidth: 600, maxHeight: '92vh', overflow: 'auto' }}>
      <h2 className="ot-dialog-title">Edit {agency.name}</h2>
      <AgencyFields values={values} errors={errors} onChange={setValues} showOwner={false} />
      <div className="ot-dialog-actions">
        <button type="button" className="ot-btn ot-btn--ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="ot-btn ot-btn--primary ot-btn--md" aria-busy={saving} disabled={saving}>
          {saving ? <><Loader />Saving</> : 'Save changes'}
        </button>
      </div>
    </Dialog>
  )
}
