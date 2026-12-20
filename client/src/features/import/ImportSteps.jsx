const STEPS = [
  'The server reads the file and matches the headers.',
  'Each row is checked: name and website required, email valid if given, country on the list (UK, USA and UAE work too).',
  'Websites already in the tracker, or repeated in the file, are skipped. Good rows still go in.',
]

// What happens to the file, shown before the first import.
export default function ImportSteps() {
  return (
    <div className="ot-card" style={{ gap: 16 }}>
      <span className="ot-hand ot-hand--sm" style={{ alignSelf: 'flex-start' }}>every skipped row gets a reason</span>
      {STEPS.map((text, i) => (
        <div key={text} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <span className="ot-step-num" style={{ margin: 0 }}>0{i + 1}</span>
          <span>{text}</span>
        </div>
      ))}
    </div>
  )
}
