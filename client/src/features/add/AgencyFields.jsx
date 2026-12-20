import { useAuth } from '../auth/AuthContext.jsx'
import { useLookups } from '../agencies/LookupsContext.jsx'

function Field({ label, name, error, children }) {
  return (
    <label className="ot-field">
      <span className="ot-label">{label}</span>
      {children}
      {error && <span key={error} className="ot-field-error ot-shake" id={`${name}-error`}>{error}</span>}
    </label>
  )
}

// The agency fields shared by Add and Edit. `showOwner` adds the lead's owner picker.
export default function AgencyFields({ values, errors, onChange, showOwner }) {
  const { user } = useAuth()
  const { countries, ownerChoices } = useLookups()
  const set = (name) => (event) => onChange({ ...values, [name]: event.target.value })
  const invalid = (name) => (errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {})

  return (
    <div className="ot-grid-2" style={{ gap: 14 }}>
      <Field label="Name" name="name" error={errors.name}>
        <input className="ot-input" type="text" value={values.name} onChange={set('name')} {...invalid('name')} autoFocus />
      </Field>
      <Field label="Website" name="website" error={errors.website}>
        <input className="ot-input ot-input--mono" type="text" placeholder="studio.com" value={values.website} onChange={set('website')} {...invalid('website')} />
      </Field>
      <Field label="Contact name (optional)" name="contactName" error={errors.contactName}>
        <input className="ot-input" type="text" value={values.contactName} onChange={set('contactName')} {...invalid('contactName')} />
      </Field>
      <Field label="Contact email (optional)" name="contactEmail" error={errors.contactEmail}>
        <input className="ot-input" type="text" inputMode="email" value={values.contactEmail} onChange={set('contactEmail')} {...invalid('contactEmail')} />
      </Field>
      <Field label="Country (optional)" name="country" error={errors.country}>
        <select className="ot-input" value={values.country} onChange={set('country')}>
          <option value="">No country</option>
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </Field>
      {showOwner && (
        <Field label="Owner" name="owner" error={errors.owner}>
          <select className="ot-input" value={values.owner} onChange={set('owner')}>
            <option value="">Me ({user.name})</option>
            {ownerChoices.filter((p) => p.id !== user.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
      )}
    </div>
  )
}
