import { useState } from 'react'
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { STAGES } from '../agencies/stages.js'
import { useStageMove } from '../agencies/useStageMove.js'
import AgencyCardBody from './AgencyCardBody.jsx'
import BoardColumn from './BoardColumn.jsx'

// Space picks a card up with the keyboard (arrows move, Space drops); Enter still opens it.
const KEYS = { start: ['Space'], cancel: ['Escape'], end: ['Space'] }

// Six columns. Dropping a card on another column changes its stage.
export default function DesktopBoard({ agencies, landedId, onOpen }) {
  const move = useStageMove()
  const [activeId, setActiveId] = useState(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { keyboardCodes: KEYS }),
  )
  const active = agencies.find((a) => a.id === activeId)

  function onDragEnd({ active: dragged, over }) {
    setActiveId(null)
    const agency = agencies.find((a) => a.id === dragged.id)
    if (agency && over && over.id !== agency.stage) move(agency, over.id)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active: dragged }) => setActiveId(dragged.id)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="ot-board" style={{ alignItems: 'start' }}>
        {STAGES.map((stage, i) => (
          <BoardColumn
            key={stage}
            stage={stage}
            cards={agencies.filter((a) => a.stage === stage)}
            landedId={landedId}
            onOpen={onOpen}
            delay={i * 50}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {active ? (
          <div className="ot-agency ot-agency--dragging">
            <AgencyCardBody agency={active} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
