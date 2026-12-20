// A friendly empty box: a hand-written line plus what to do next.
export default function EmptyState({ note, children, style }) {
  return (
    <div className="ot-empty ot-pop" style={style}>
      <span className="ot-hand ot-hand--sm" style={{ color: 'var(--text-primary)' }}>{note}</span>
      <span>{children}</span>
    </div>
  )
}
