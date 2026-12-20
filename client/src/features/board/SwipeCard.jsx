import { useRef, useState } from 'react'
import { DueTag, OwnerAvatar } from '../agencies/AgencyBits.jsx'
import { STAGE_LABEL, nextStage, previousStage } from '../agencies/stages.js'

const THRESHOLD = 80 // px of swipe that counts as a move

// Phone card: swipe right for the next stage, left for the previous one,
// or use the Back / Lost / Next buttons.
export default function SwipeCard({ agency, landed, onMove, onOpen }) {
  const [dx, setDx] = useState(0)
  const [leaving, setLeaving] = useState(null)
  const start = useRef(null)
  const next = nextStage(agency.stage)
  const back = previousStage(agency.stage)

  function go(direction, stage) {
    setLeaving(direction)
    setTimeout(() => onMove(agency, stage), 200)
  }

  const handlers = {
    onPointerDown(event) {
      if (event.target.closest('button')) return
      start.current = event.clientX
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove(event) {
      if (start.current !== null) setDx(event.clientX - start.current)
    },
    onPointerUp() {
      if (start.current === null) return
      start.current = null
      if (dx > THRESHOLD && next) go('right', next)
      else if (dx < -THRESHOLD && back) go('left', back)
      else setDx(0)
    },
    onPointerCancel() {
      start.current = null
      setDx(0)
    },
  }

  let className = 'ot-agency ot-swipe'
  if (dx > 40 && next) className += ' ot-swipe--next'
  if (dx < -40 && back) className += ' ot-swipe--back'
  if (leaving) className += ` ot-swipe--leaving-${leaving}`
  if (landed) className += ' ot-agency--landed'
  const dragging = start.current !== null

  return (
    <div style={{ position: 'relative' }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, borderRadius: 8, border: '1.5px dashed var(--border-strong)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
        <span>{back ? `Back: ${STAGE_LABEL[back]}` : ''}</span>
        <span>{next ? `Next: ${STAGE_LABEL[next]}` : ''}</span>
      </div>
      <div
        className={className}
        {...handlers}
        style={{ position: 'relative', transform: `translateX(${dx}px) rotate(${dx / 30}deg)`, transition: dragging ? 'none' : 'transform .2s ease-out' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <button type="button" className="ot-btn ot-btn--ghost ot-linkbtn" style={{ fontSize: 17 }} onClick={() => onOpen(agency.id)}>
            {agency.name}
          </button>
          <OwnerAvatar owner={agency.owner} />
        </div>
        <span className="ot-agency-site">{agency.website}{agency.country ? `, ${agency.country}` : ''}</span>
        <DueTag agency={agency} showNone={false} style={{ alignSelf: 'flex-start' }} />
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button type="button" className="ot-btn" style={{ height: 40, flex: 1 }} disabled={!back} onClick={() => go('left', back)}>Back</button>
          <button type="button" className="ot-btn ot-btn--danger" style={{ height: 40, flex: 1 }} disabled={agency.stage === 'lost'} onClick={() => onMove(agency, 'lost')}>Lost</button>
          <button type="button" className="ot-btn ot-btn--primary" style={{ height: 40, flex: 1 }} disabled={!next} onClick={() => go('right', next)}>Next</button>
        </div>
      </div>
    </div>
  )
}
