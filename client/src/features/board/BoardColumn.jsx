import { useDroppable } from '@dnd-kit/core'
import { STAGE_LABEL } from '../agencies/stages.js'
import BoardCard from './BoardCard.jsx'

// One stage column. Turns tinted and dashed while a card is held over it.
export default function BoardColumn({ stage, cards, landedId, onOpen, delay }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })

  return (
    <section
      ref={setNodeRef}
      className={isOver ? 'ot-col ot-col--drop ot-enter' : 'ot-col ot-enter'}
      style={{ animationDelay: `${delay}ms` }}
      aria-label={`${STAGE_LABEL[stage]}, ${cards.length} agencies`}
    >
      <div className="ot-col-head">
        <span>{STAGE_LABEL[stage]}</span>
        <span className="ot-mono" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{cards.length}</span>
      </div>
      {cards.map((agency) => (
        <BoardCard key={agency.id} agency={agency} landed={agency.id === landedId} onOpen={onOpen} />
      ))}
      {cards.length === 0 && (
        <div style={{ border: '1.5px dashed var(--border-subtle)', borderRadius: 8, padding: '18px 10px', textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
          Drop a card here
        </div>
      )}
    </section>
  )
}
