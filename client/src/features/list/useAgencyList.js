import { useCallback, useEffect, useState } from 'react'
import { on } from '../../shared/events.js'
import { agenciesApi } from '../agencies/agenciesApi.js'

const SEARCH_DELAY_MS = 250 // wait for a pause in typing before asking the server

// One page of GET /api/agencies with the search and filters; reloads after any change.
export function useAgencyList({ q, stage, owner, page }) {
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    const params = { q: q.trim(), stage, owner: owner === 'all' ? '' : owner, page }
    return agenciesApi
      .list(params)
      .then(setResult)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [q, stage, owner, page])

  useEffect(() => {
    const timer = setTimeout(load, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [load])

  useEffect(() => {
    const names = ['agency-updated', 'agency-created', 'agency-removed', 'agencies-reload']
    const stops = names.map((name) => on(name, (detail) => (detail?.optimistic ? null : load())))
    return () => stops.forEach((stop) => stop())
  }, [load])

  return { result, error, loading }
}
