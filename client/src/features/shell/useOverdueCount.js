import { useEffect, useState } from 'react'
import { on } from '../../shared/events.js'
import { agenciesApi } from '../agencies/agenciesApi.js'

const REFRESH_MS = 60000 // follow-ups become overdue as time passes, so check each minute

// The number on the Overdue nav item. Asks the server again after any change.
export function useOverdueCount() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let alive = true
    const load = () =>
      agenciesApi
        .overdue(1)
        .then((data) => alive && setCount(data.total))
        .catch(() => {})

    load()
    const timer = setInterval(load, REFRESH_MS)
    const stops = ['agency-updated', 'agency-removed', 'agencies-reload'].map((name) => on(name, load))
    return () => {
      alive = false
      clearInterval(timer)
      stops.forEach((stop) => stop())
    }
  }, [])

  return count
}
