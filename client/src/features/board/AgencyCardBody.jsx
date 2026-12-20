import { DueTag, OwnerAvatar } from '../agencies/AgencyBits.jsx'

// What a board card shows: name, website, country, owner and follow-up (DESIGN.md decision 2).
export default function AgencyCardBody({ agency }) {
  return (
    <>
      <span className="ot-agency-name">{agency.name}</span>
      <span className="ot-agency-site">{agency.website}</span>
      <span className="ot-agency-meta">
        <span>{agency.country ?? ''}</span>
        <OwnerAvatar owner={agency.owner} />
      </span>
      <DueTag agency={agency} showNone={false} style={{ alignSelf: 'flex-start' }} />
    </>
  )
}
