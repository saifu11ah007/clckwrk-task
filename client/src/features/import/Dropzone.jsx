import { useRef, useState } from 'react'

// Drop a .csv here or click to pick one. Only remembers the file; ImportPage sends it.
export default function Dropzone({ file, onFile }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)

  function onDrop(event) {
    event.preventDefault()
    setOver(false)
    const dropped = event.dataTransfer.files?.[0]
    if (dropped) onFile(dropped)
  }

  return (
    <div
      className={over ? 'ot-dropzone ot-dropzone--over' : 'ot-dropzone'}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <span className="ot-hand">drop a .csv here</span>
      <span className="ot-display" style={{ fontSize: 24 }}>CSV, up to 1 MB</span>
      <span className="ot-help" style={{ textAlign: 'center' }}>
        Headers: <span className="ot-code">name</span> <span className="ot-code">website</span>{' '}
        <span className="ot-code">country</span> <span className="ot-code">contactName</span>{' '}
        <span className="ot-code">contactEmail</span>. Case and spaces in headers are ignored.
      </span>
      <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={(e) => e.target.files[0] && onFile(e.target.files[0])} />
      <button type="button" className="ot-btn ot-btn--md" onClick={() => input.current.click()}>
        {file ? 'Pick another file' : 'Choose a file'}
      </button>
      {file && <span className="ot-mono" style={{ overflowWrap: 'anywhere' }}>{file.name}, {Math.ceil(file.size / 1024)} KB</span>}
    </div>
  )
}
