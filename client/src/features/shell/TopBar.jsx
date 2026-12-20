import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { pageTitle } from './navItems.js'
import { useShell } from './ShellContext.jsx'

// Page title, name search, Import CSV and Add agency.
// The search filters the board, searches the list, and from other pages jumps to the list.
export default function TopBar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { isLead } = useAuth()
  const { query, setQuery, openAdd } = useShell()
  const { title, sub } = pageTitle(pathname, isLead)

  function onSearch(event) {
    setQuery(event.target.value)
    if (pathname !== '/' && !pathname.startsWith('/agencies')) navigate('/agencies')
  }

  return (
    <header className="ot-topbar">
      <div style={{ minWidth: 0 }}>
        <h1 className="ot-display" style={{ fontSize: 30, lineHeight: 1.1 }}>{title}</h1>
        <p className="ot-help ot-hide-sm" style={{ marginTop: 2 }}>{sub}</p>
      </div>
      <div className="ot-topbar-actions">
        <label className="ot-search ot-topbar-search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" className="ot-doodle-stroke" style={{ strokeWidth: 2 }} />
            <path d="M16 16 L20 20" className="ot-doodle-stroke" style={{ strokeWidth: 2 }} />
          </svg>
          <input type="search" aria-label="Search agencies by name" placeholder="Search by name" value={query} onChange={onSearch} />
        </label>
        <button type="button" className="ot-btn ot-btn--md ot-hide-sm" onClick={() => navigate('/import')}>Import CSV</button>
        <button type="button" className="ot-btn ot-btn--primary ot-btn--md" onClick={openAdd}>Add agency</button>
      </div>
    </header>
  )
}
