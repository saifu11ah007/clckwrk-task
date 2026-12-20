import { useState } from 'react'
import { ago, whenLabel } from '../agencies/format.js'
import Loader from '../../shared/ui/Loader.jsx'
import { activityText, changeLines } from './activityText.js'

// The agency's timeline, newest first, with "Show older" for the next 10.
export default function ActivitySection({ activity, onLoadOlder }) {
  const [loading, setLoading] = useState(false)
  const { items, page, totalPages, total } = activity

  async function older() {
    setLoading(true)
    await onLoadOlder().catch(() => {})
    setLoading(false)
  }

  return (
    <div className="ot-section">
      <div className="ot-row ot-row--between" style={{ alignItems: 'baseline', gap: 8 }}>
        <span className="ot-kicker">Activity</span>
        <span className="ot-mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          {total} {total === 1 ? 'entry' : 'entries'}, newest first
        </span>
      </div>
      <ul className="ot-timeline">
        {items.map((entry, i) => (
          <li key={`${entry.at}-${i}`} className={i === 0 ? 'ot-event ot-event--latest' : 'ot-event'}>
            <span className="ot-event-dot"></span>
            <div>
              <div>{activityText(entry)}</div>
              {entry.type === 'updated' && (
                <ul className="ot-earlier">
                  {changeLines(entry).map((line) => <li key={line} className="ot-mono">{line}</li>)}
                </ul>
              )}
              <div className="ot-event-meta" title={whenLabel(entry.at)}>
                {entry.by?.name ?? 'Someone'}, {ago(entry.at)}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {page < totalPages && (
        <button type="button" className="ot-btn" style={{ alignSelf: 'flex-start' }} onClick={older} disabled={loading}>
          {loading ? <><Loader />Loading</> : 'Show older'}
        </button>
      )}
    </div>
  )
}
