import Loader from '../../shared/ui/Loader.jsx'

// Grey blocks shaped like the board while the agencies load.
export default function BoardSkeleton() {
  return (
    <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-secondary)' }}>
        <Loader />
        <span className="ot-mono">Loading the pipeline</span>
      </div>
      <div className="ot-skel-grid">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ot-skeleton" style={{ height: 26, width: '62%', animationDelay: `${i * 60}ms` }} />
            <div className="ot-skeleton" style={{ height: 104, animationDelay: `${i * 60 + 80}ms` }} />
            <div className="ot-skeleton" style={{ height: 104, animationDelay: `${i * 60 + 160}ms` }} />
          </div>
        ))}
      </div>
    </div>
  )
}
