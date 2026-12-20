import { useState } from 'react'
import { STAGES, STAGE_LABEL } from '../agencies/stages.js'
import { useStageMove } from '../agencies/useStageMove.js'
import EmptyState from '../../shared/ui/EmptyState.jsx'
import StageTabs from './StageTabs.jsx'
import SwipeCard from './SwipeCard.jsx'

// Under 720 px the board shows one stage at a time, picked from the tabs.
export default function PhoneBoard({ agencies, landedId, onOpen }) {
  const move = useStageMove()
  const [stage, setStage] = useState('found')
  const counts = Object.fromEntries(STAGES.map((s) => [s, agencies.filter((a) => a.stage === s).length]))
  const cards = agencies.filter((a) => a.stage === stage)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <StageTabs current={stage} counts={counts} onPick={setStage} />
      <div style={{ padding: '10px 12px', border: '1.5px dashed var(--border-strong)', borderRadius: 8 }}>
        <div className="ot-swipe-hint">
          <span>Swipe left: back</span>
          <span>Swipe right: next</span>
        </div>
      </div>
      {cards.map((agency) => (
        <SwipeCard key={agency.id} agency={agency} landed={agency.id === landedId} onMove={move} onOpen={onOpen} />
      ))}
      {cards.length === 0 && <EmptyState note="empty column">Nothing in {STAGE_LABEL[stage]} right now.</EmptyState>}
    </div>
  )
}
