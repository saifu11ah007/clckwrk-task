import { useDraggable } from '@dnd-kit/core'
import AgencyCardBody from './AgencyCardBody.jsx'

// A draggable card. A short press is a click (opens details); moving 6 px starts a drag.
export default function BoardCard({ agency, landed, onOpen }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: agency.id })

  let className = 'ot-agency ot-cardbtn'
  if (landed) className += ' ot-agency--landed'
  if (isDragging) className += ' ot-agency--ghost'

  return (
    <button
      type="button"
      ref={setNodeRef}
      className={className}
      onClick={() => onOpen(agency.id)}
      {...attributes}
      {...listeners}
      aria-roledescription="Draggable agency card"
      aria-label={`${agency.name}. Press Space to pick up and move, Enter to open.`}
    >
      <AgencyCardBody agency={agency} />
    </button>
  )
}
