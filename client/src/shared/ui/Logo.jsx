// The "reach out" mark: a contact dot sending signals. Drawn for ink backgrounds.
export function LogoMark({ size = 42 }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" style={{ flex: 'none' }}>
      <circle cx="27" cy="39" r="15" fill="#c5e35a" stroke="#f7f5ee" strokeWidth="3" />
      <circle cx="27" cy="39" r="5" fill="#151714" />
      <path d="M37.5 21.5 A 20 20 0 0 1 44.5 29" fill="none" stroke="#c5e35a" strokeWidth="4" strokeLinecap="round" />
      <path d="M40.5 13 A 29 29 0 0 1 53 26" fill="none" stroke="#f7f5ee" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

// "outreach" in the display font + "tracker" hand-written in lime, for ink backgrounds.
export function Wordmark({ size = 21 }) {
  return (
    <span style={{ display: 'flex', alignItems: 'baseline', gap: 5, whiteSpace: 'nowrap' }}>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: size,
          letterSpacing: '-0.03em',
          color: '#f7f5ee',
        }}
      >
        outreach
      </span>
      <span className="ot-hand" style={{ fontSize: size + 2, color: '#c5e35a', transform: 'rotate(-4deg)' }}>
        tracker
      </span>
    </span>
  )
}
