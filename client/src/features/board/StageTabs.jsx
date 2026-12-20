import { STAGES, STAGE_LABEL } from '../agencies/stages.js'
import { useDragScroll } from './useDragScroll.js'

// Phone board: one pill per stage with its count; the row scrolls sideways.
export default function StageTabs({ current, counts, onPick }) {
  const dragScroll = useDragScroll()

  function pick(stage, event) {
    onPick(stage)
    event.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  return (
    <div className="ot-stagetabs" role="tablist" aria-label="Stages" {...dragScroll}>
      {STAGES.map((stage) => (
        <button
          key={stage}
          type="button"
          role="tab"
          className="ot-stagetab"
          aria-selected={stage === current}
          onClick={(event) => pick(stage, event)}
        >
          {STAGE_LABEL[stage]}
          <span className="ot-mono" style={{ fontSize: 12 }}>{counts[stage] ?? 0}</span>
        </button>
      ))}
    </div>
  )
}
