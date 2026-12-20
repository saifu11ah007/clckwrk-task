import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { LogoMark, Wordmark } from '../../shared/ui/Logo.jsx'
import NavIcon from '../../shared/ui/NavIcon.jsx'
import { firstName, initials } from '../agencies/format.js'
import { NAV_ITEMS } from './navItems.js'

const LIME_COUNT = { background: '#c5e35a', color: '#151714', borderColor: '#c5e35a' }

// Ink sidebar on desktop; the same element becomes a top bar under 1024 px (CSS only).
export default function Sidebar({ overdueCount }) {
  const { user, isLead, signOut } = useAuth()
  const name = firstName(user.name).toLowerCase()
  const note = overdueCount
    ? `hey ${name}, ${overdueCount} follow-up${overdueCount === 1 ? ' is' : 's are'} waiting`
    : `hey ${name}, all caught up`

  return (
    <aside className="ot-sidebar">
      <div className="ot-sidebar-logo" role="img" aria-label="Outreach Tracker">
        <LogoMark size={42} />
        <span className="ot-hide-md"><Wordmark size={21} /></span>
      </div>
      <nav aria-label="Main" className="ot-sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className="ot-sidenav ot-press">
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </span>
            {item.showsOverdue && overdueCount > 0 && (
              <span className="ot-count" style={LIME_COUNT}>{overdueCount}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <span className="ot-hand ot-hand--sm ot-hide-md" style={{ color: '#c5e35a', padding: '0 8px' }}>{note}</span>
      <div className="ot-sidebar-spacer"></div>
      <div className="ot-sidebar-user">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="ot-avatar ot-avatar--you" style={{ width: 36, height: 36 }}>{initials(user.name)}</span>
          <div className="ot-hide-md" style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap' }}>{user.name}</div>
            <span className={isLead ? 'ot-badge ot-badge--lime' : 'ot-badge'}>{user.role}</span>
          </div>
        </div>
        <button type="button" className="ot-btn ot-btn--on-ink" onClick={signOut}>Sign out</button>
      </div>
    </aside>
  )
}
