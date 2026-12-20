// Counts from the server, then every skipped row with its reason.
// Row numbers match the file: row 1 is the header, so the first agency is row 2.
export default function ImportResult({ result, ownerName, onBoard, onAgain }) {
  return (
    <div className="ot-stack" style={{ gap: 16 }}>
      <div className="ot-stats">
        <div className="ot-stat ot-pop" style={{ background: 'var(--action-primary)', color: '#151714', boxShadow: 'var(--shadow-sm)' }}>
          <span className="ot-stat-label" style={{ color: '#151714' }}>Added for {ownerName}</span>
          <span className="ot-stat-value" style={{ fontSize: 52 }}>{result.added}</span>
        </div>
        <div className="ot-stat ot-stat--alert ot-pop" style={{ animationDelay: '.12s', boxShadow: 'var(--shadow-on-ink)' }}>
          <span className="ot-stat-label">Skipped</span>
          <span className="ot-stat-value" style={{ fontSize: 52 }}>{result.skipped}</span>
        </div>
      </div>
      <p className="ot-help" style={{ margin: 0 }}>{result.total} rows read from the file.</p>
      {result.skippedRows.length > 0 && (
        <div className="ot-table-wrap">
          <table className="ot-table" style={{ minWidth: 380 }}>
            <thead>
              <tr>
                <th scope="col" style={{ width: '16%' }}>Row</th>
                <th scope="col">Reason</th>
              </tr>
            </thead>
            <tbody>
              {result.skippedRows.map((row) => (
                <tr key={row.row}>
                  <td className="ot-mono">{row.row}</td>
                  <td>{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="ot-row">
        <button type="button" className="ot-btn ot-btn--primary ot-btn--md" onClick={onBoard}>See them on the board</button>
        <button type="button" className="ot-btn ot-btn--md" onClick={onAgain}>Import another file</button>
      </div>
    </div>
  )
}
