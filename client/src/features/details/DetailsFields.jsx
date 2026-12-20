import { useAuth } from '../auth/AuthContext.jsx'
import { OwnerAvatar } from '../agencies/AgencyBits.jsx'
import { useLookups } from '../agencies/LookupsContext.jsx'

function Item({ label, children }) {
  return (
    <div>
      <div className="ot-kicker">{label}</div>
      <div>{children}</div>
    </div>
  )
}

// Country, contact, email and owner (+ Reassign for leads).
export default function DetailsFields({ agency, onReassign }) {
  const { isLead } = useAuth()
  const { countryName } = useLookups()

  return (
    <div className="ot-grid-2">
      <Item label="Country">{countryName(agency.country)}</Item>
      <Item label="Contact">{agency.contactName || 'Not given'}</Item>
      <Item label="Email">
        {agency.contactEmail ? (
          <a className="ot-mono" style={{ fontSize: 14, wordBreak: 'break-all', color: 'var(--link)' }} href={`mailto:${agency.contactEmail}`}>
            {agency.contactEmail}
          </a>
        ) : (
          'Not given'
        )}
      </Item>
      <Item label="Owner">
        <span className="ot-row" style={{ gap: 8 }}>
          <OwnerAvatar owner={agency.owner} />
          <span>{agency.owner?.name}</span>
          {isLead && (
            <button type="button" className="ot-btn" style={{ height: 32, fontSize: 13, padding: '0 12px' }} onClick={onReassign}>
              Reassign
            </button>
          )}
        </span>
      </Item>
    </div>
  )
}
