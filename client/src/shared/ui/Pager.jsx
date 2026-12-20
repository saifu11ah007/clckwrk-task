// Previous / next paging with "Page 2 of 5". Hidden when everything fits on one page.
export default function Pager({ page, totalPages, onPage, note }) {
  if (totalPages <= 1) {
    return note ? <span className="ot-mono" style={{ color: 'var(--text-secondary)' }}>{note}</span> : null
  }
  return (
    <div className="ot-pager" style={{ flexWrap: 'wrap' }}>
      <button type="button" className="ot-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span className="ot-page" aria-current="page">{page}</span>
      <span className="ot-mono" style={{ color: 'var(--text-secondary)' }}>
        of {totalPages}{note ? `, ${note}` : ''}
      </span>
      <button type="button" className="ot-btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </div>
  )
}
