import { useState } from 'react'
import Dialog from '../../shared/ui/Dialog.jsx'
import Loader from '../../shared/ui/Loader.jsx'
import { emit } from '../../shared/events.js'
import { useToast } from '../../shared/ui/ToastContext.jsx'
import { agenciesApi } from '../agencies/agenciesApi.js'

// Deleting is for good (notes and history go too), so it always asks first.
export default function DeleteDialog({ agency, onClose, onDeleted }) {
  const showToast = useToast()
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function confirm() {
    setSaving(true)
    try {
      await agenciesApi.remove(agency.id)
      emit('agency-removed', { id: agency.id })
      showToast(`Deleted ${agency.name}`)
      onDeleted()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog label="Delete agency" role="alertdialog" onClose={onClose}>
      <h2 className="ot-dialog-title">Delete {agency.name}?</h2>
      <p style={{ margin: 0 }}>Its notes, follow-up and activity are removed too. This can not be undone.</p>
      {error && <span className="ot-field-error ot-shake">{error}</span>}
      <div className="ot-dialog-actions">
        <button type="button" className="ot-btn ot-btn--ghost" onClick={onClose} autoFocus>Keep it</button>
        <button type="button" className="ot-btn ot-btn--danger ot-btn--md" onClick={confirm} disabled={saving} aria-busy={saving}>
          {saving ? <><Loader />Deleting</> : 'Delete for good'}
        </button>
      </div>
    </Dialog>
  )
}
