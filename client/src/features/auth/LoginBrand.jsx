import { LogoMark, Wordmark } from '../../shared/ui/Logo.jsx'

const SAMPLE_CARDS = [
  { name: 'Copperfield Digital', site: 'copperfield.example', tag: 'ot-stage ot-stage--replied', label: 'Replied', tilt: -3 },
  { name: 'Harbor Lane Studio', site: 'harborlane.example', tag: 'ot-due ot-due--overdue', label: 'Overdue 1d', tilt: 2 },
  { name: 'Granite Peak Marketing', site: 'granitepeak.example', tag: 'ot-stage ot-stage--client', label: 'Client', tilt: -1 },
]

// The ink half of the sign-in screen: logo, headline and three sample cards.
export default function LoginBrand() {
  return (
    <div className="ot-login-brand">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }} role="img" aria-label="Outreach Tracker">
        <LogoMark size={52} />
        <Wordmark size={26} />
      </div>
      <div>
        <span className="ot-hand" style={{ color: '#c5e35a' }}>psst, the board missed you</span>
        <h1 className="ot-display ot-login-title ot-enter">
          Outreach,{' '}
          <span
            style={{
              display: 'inline-block', background: '#c5e35a', color: '#151714', border: '2px solid #f7f5ee',
              borderRadius: 12, padding: '0 0.14em 0.04em', boxShadow: '5px 5px 0 #f7f5ee', transform: 'rotate(-1.5deg)',
            }}
          >
            minus
          </span>{' '}
          the chaos.
        </h1>
      </div>
      <div aria-hidden="true" className="ot-login-cards">
        {SAMPLE_CARDS.map((card, i) => (
          <div
            key={card.name}
            className="ot-agency ot-pop"
            style={{ width: 200, transform: `rotate(${card.tilt}deg)`, animationDelay: `${0.15 * (i + 1)}s`, boxShadow: '4px 4px 0 #c5e35a' }}
          >
            <p className="ot-agency-name">{card.name}</p>
            <p className="ot-agency-site">{card.site}</p>
            <span className={card.tag} style={{ alignSelf: 'flex-start' }}>{card.label}</span>
          </div>
        ))}
      </div>
      <p className="ot-mono ot-login-foot" style={{ margin: 0, color: '#aeb0a6' }}>
        Sessions end after 30 minutes without activity.
      </p>
    </div>
  )
}
