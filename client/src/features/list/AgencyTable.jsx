import { DueTag, OwnerAvatar, StageBadge } from '../agencies/AgencyBits.jsx'
import { useLookups } from '../agencies/LookupsContext.jsx'

// Wide screens: one row per agency. Click the name to open details.
export default function AgencyTable({ agencies, onOpen }) {
  const { countryName } = useLookups()

  return (
    <div className="ot-table-wrap ot-enter" style={{ animationDelay: '60ms' }}>
      <table className="ot-table" style={{ minWidth: 860 }}>
        <thead>
          <tr>
            <th scope="col" style={{ width: '26%' }}>Agency</th>
            <th scope="col" style={{ width: '22%' }}>Website</th>
            <th scope="col" style={{ width: '14%' }}>Country</th>
            <th scope="col" style={{ width: '13%' }}>Stage</th>
            <th scope="col" style={{ width: '9%' }}>Owner</th>
            <th scope="col" style={{ width: '16%' }}>Follow-up</th>
          </tr>
        </thead>
        <tbody>
          {agencies.map((agency) => (
            <tr key={agency.id}>
              <td>
                <button type="button" className="ot-btn ot-btn--ghost ot-linkbtn" style={{ fontSize: 15 }} onClick={() => onOpen(agency.id)}>
                  {agency.name}
                </button>
              </td>
              <td className="ot-mono">{agency.website}</td>
              <td>{agency.country ? countryName(agency.country) : ''}</td>
              <td><StageBadge stage={agency.stage} /></td>
              <td><OwnerAvatar owner={agency.owner} /></td>
              <td><DueTag agency={agency} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
