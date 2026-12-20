import { useCallback, useEffect, useRef, useState } from 'react'
import { on } from '../../shared/events.js'
import { listAllAgencies } from '../agencies/agenciesApi.js'

// Swaps in the new copy of an agency (or adds it if the board did not have it).
function upsert(list, agency) {
  const found = list.some((a) => a.id === agency.id)
  return found ? list.map((a) => (a.id === agency.id ? { ...a, ...agency } : a)) : [agency, ...list]
}

// Every agency the user may see, kept in step with changes made anywhere in the app.
export function useBoard() {
  const [agencies, setAgencies] = useState(null) // null while loading
  const [error, setError] = useState(null)
  const [landedId, setLandedId] = useState(null)
  const landedTimer = useRef(null)

  const load = useCallback(() => {
    setError(null)
    listAllAgencies()
      .then(setAgencies)
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    load()
    const flash = (id) => {
      clearTimeout(landedTimer.current)
      setLandedId(id)
      landedTimer.current = setTimeout(() => setLandedId(null), 1000)
    }
    const stops = [
      on('agency-updated', ({ agency, landed }) => {
        setAgencies((list) => list && upsert(list, agency))
        if (landed) flash(agency.id)
      }),
      on('agency-created', ({ agency }) => setAgencies((list) => list && upsert(list, agency))),
      on('agency-removed', ({ id }) => setAgencies((list) => list && list.filter((a) => a.id !== id))),
      on('agencies-reload', load),
    ]
    return () => {
      clearTimeout(landedTimer.current)
      stops.forEach((stop) => stop())
    }
  }, [load])

  return { agencies, error, landedId, reload: load }
}
