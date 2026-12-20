import { useEffect, useState } from 'react'
import { on } from '../events.js'

const COLOURS = ['#c5e35a', '#151714', '#f7f5ee']
const BITS = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2
  const dist = 150 + ((i * 37) % 110)
  return {
    bg: COLOURS[i % 3],
    to: `translate(${Math.round(Math.cos(angle) * dist)}px, ${Math.round(Math.sin(angle) * dist - 40)}px) rotate(${(i * 53) % 360}deg)`,
  }
})

// Listens for emit('celebrate') (an agency became a client) and plays one burst.
export default function Confetti() {
  const [phase, setPhase] = useState('off') // off -> start -> fly -> off

  useEffect(
    () =>
      on('celebrate', () => {
        setPhase('start')
        setTimeout(() => setPhase('fly'), 40)
        setTimeout(() => setPhase('off'), 1500)
      }),
    [],
  )

  if (phase === 'off') return null
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const flying = phase === 'fly'

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 70, pointerEvents: 'none' }}>
      {!calm &&
        BITS.map((bit, i) => (
          <span
            key={i}
            style={{
              position: 'absolute', left: '50%', top: '42%', width: 10, height: 14, margin: '-7px 0 0 -5px',
              border: '1.5px solid #151714', borderRadius: 2, background: bit.bg,
              transform: flying ? bit.to : 'translate(0, 0)', opacity: flying ? 0 : 1,
              transition: 'transform 1.05s cubic-bezier(.2,.8,.2,1), opacity 1.15s ease-in',
            }}
          />
        ))}
      <div style={{ position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%, -50%)' }}>
        <span className="ot-stamp" style={{ fontSize: 34, background: '#c5e35a', color: '#151714', boxShadow: '5px 5px 0 #151714' }}>
          New client
        </span>
      </div>
    </div>
  )
}
