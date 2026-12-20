import { NAV_ICONS } from '../../assets/nav-icons.js'

// One of our hand-drawn line icons: board, list, overdue, import or me.
export default function NavIcon({ name, size = 19 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: 'none' }}
    >
      <path d={NAV_ICONS[name]} />
    </svg>
  )
}
