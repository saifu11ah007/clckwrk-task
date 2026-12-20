import { useAuth } from '../auth/AuthContext.jsx'
import { firstName } from './format.js'
import { useLookups } from './LookupsContext.jsx'

// Lead only: Everyone / Mine / one button per teammate. value is 'all' or a user id.
export default function OwnerFilter({ value, onChange, compact = false }) {
  const { user, isLead } = useAuth()
  const { users } = useLookups()
  if (!isLead) return null

  const options = [
    { id: 'all', label: 'Everyone' },
    { id: user.id, label: 'Mine' },
    ...users.filter((u) => u.id !== user.id).map((u) => ({ id: u.id, label: firstName(u.name) })),
  ]

  return (
    <div className="ot-segmented" role="group" aria-label="Owner" style={{ flexWrap: 'wrap' }}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="ot-segment"
          style={compact ? { padding: '0 12px' } : undefined}
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
