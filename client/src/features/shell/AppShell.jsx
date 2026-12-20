import { useMemo, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { LookupsProvider } from '../agencies/LookupsContext.jsx'
import AgencyDrawer from '../details/AgencyDrawer.jsx'
import AddAgencyDialog from '../add/AddAgencyDialog.jsx'
import { ShellContext } from './ShellContext.jsx'
import { useOverdueCount } from './useOverdueCount.js'
import Sidebar from './Sidebar.jsx'
import TopBar from './TopBar.jsx'
import BottomNav from './BottomNav.jsx'

// The signed-in layout: sidebar (or top bar / bottom tabs on smaller screens),
// the current page, and the drawer and add dialog that any page can open.
export default function AppShell() {
  const [openId, setOpenId] = useState(null)
  const [adding, setAdding] = useState(false)
  const [query, setQuery] = useState('')
  const overdueCount = useOverdueCount()

  const shell = useMemo(
    () => ({ openAgency: setOpenId, openAdd: () => setAdding(true), query, setQuery }),
    [query],
  )

  return (
    <LookupsProvider>
      <ShellContext.Provider value={shell}>
        <div className="ot-shell">
          <Sidebar overdueCount={overdueCount} />
          <div className="ot-appmain">
            <TopBar />
            <main className="ot-content">
              <Outlet />
            </main>
          </div>
          <BottomNav overdueCount={overdueCount} />
        </div>
        {openId && <AgencyDrawer id={openId} onClose={() => setOpenId(null)} />}
        {adding && <AddAgencyDialog onClose={() => setAdding(false)} />}
      </ShellContext.Provider>
    </LookupsProvider>
  )
}
