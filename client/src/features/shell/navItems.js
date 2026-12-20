// The four main screens, in the order of the sidebar and the phone tab bar.
export const NAV_ITEMS = [
  { to: '/', label: 'Pipeline', short: 'Board', icon: 'board' },
  { to: '/agencies', label: 'Agencies', short: 'List', icon: 'list' },
  { to: '/overdue', label: 'Overdue', short: 'Overdue', icon: 'overdue', showsOverdue: true },
  { to: '/import', label: 'Import CSV', short: 'Import', icon: 'import' },
]

// Title and one-line help for the top bar of each screen.
export function pageTitle(pathname, isLead) {
  if (pathname.startsWith('/agencies')) {
    return { title: 'Agencies', sub: 'Search matches any part of the name. 20 per page.' }
  }
  if (pathname.startsWith('/overdue')) {
    return { title: 'Overdue', sub: 'Active agencies whose follow-up time has passed, oldest first.' }
  }
  if (pathname.startsWith('/import')) {
    return { title: 'Import a CSV', sub: 'Checked on the server. Good rows go in, bad rows come back with a reason.' }
  }
  const whose = isLead ? 'Everyone\u2019s agencies.' : 'Your agencies.'
  return { title: 'Pipeline', sub: `${whose} Drag a card to move its stage, click it for details.` }
}
