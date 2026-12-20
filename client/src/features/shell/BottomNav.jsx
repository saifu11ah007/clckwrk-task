import { NavLink } from 'react-router-dom'
import NavIcon from '../../shared/ui/NavIcon.jsx'
import { NAV_ITEMS } from './navItems.js'

const BADGE = {
  position: 'absolute', top: -7, left: 15, minWidth: 18, height: 18, fontSize: 11,
  background: '#c5e35a', color: '#151714', borderColor: '#151714',
}

// Phone only (shown by CSS under 720 px): icon tabs at the bottom of the screen.
export default function BottomNav({ overdueCount }) {
  return (
    <nav className="ot-bottomnav" aria-label="Main, phone">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/'} className="ot-bottomnav-item">
          <span style={{ position: 'relative', display: 'flex' }}>
            <NavIcon name={item.icon} size={23} />
            {item.showsOverdue && overdueCount > 0 && <span className="ot-count" style={BADGE}>{overdueCount}</span>}
          </span>
          <span>{item.short}</span>
        </NavLink>
      ))}
    </nav>
  )
}
