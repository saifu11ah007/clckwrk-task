import { STAGES, STAGE_LABEL } from '../agencies/stages.js'
import { useStageMove } from '../agencies/useStageMove.js'

// Stage chips: the keyboard-friendly way to move an agency (no dragging needed).
export default function StageSection({ agency }) {
  const move = useStageMove()

  return (
    <div className="ot-section">
      <div className="ot-row ot-row--between" style={{ alignItems: 'baseline', gap: 8 }}>
        <span className="ot-kicker">Stage</span>
        <span className="ot-help" style={{ fontSize: 13 }}>Any stage can move to any other</span>
      </div>
      <div className="ot-row" style={{ gap: 8 }}>
        {STAGES.map((stage) => (
          <button
            key={stage}
            type="button"
            className="ot-chip"
            aria-pressed={agency.stage === stage}
            onClick={() => move(agency, stage)}
          >
            {STAGE_LABEL[stage]}
          </button>
        ))}
      </div>
    </div>
  )
}
