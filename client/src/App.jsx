import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState('checking…')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('API not reachable'))
  }, [])

  return (
    <main className="setup">
      <h1>Outreach Tracker</h1>
      <p>API: {status}</p>
    </main>
  )
}
