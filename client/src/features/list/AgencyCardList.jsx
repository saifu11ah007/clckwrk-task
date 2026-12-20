import { DueTag, OwnerAvatar, StageBadge } from '../agencies/AgencyBits.jsx'

// Phones: the table becomes stacked cards.
export default function AgencyCardList({ agencies, onOpen }) {
  return (
    <div className="ot-stack" style={{ gap: 10 }}>
      {agencies.map((agency) => (
        <button key={agency.id} type="button" className="ot-agency ot-cardbtn ot-enter" style={{ cursor: 'pointer' }} onClick={() => onOpen(agency.id)}>
          <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
            <span className="ot-agency-name" style={{ fontSize: 16 }}>{agency.name}</span>
            <OwnerAvatar owner={agency.owner} />
          </span>
          <span className="ot-agency-site">{agency.website}{agency.country ? `, ${agency.country}` : ''}</span>
          <span className="ot-row" style={{ gap: 8 }}>
            <StageBadge stage={agency.stage} />
            <DueTag agency={agency} />
          </span>
        </button>
      ))}
    </div>
  )
}
