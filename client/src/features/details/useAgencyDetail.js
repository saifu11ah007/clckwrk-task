import { useCallback, useEffect, useState } from 'react'
import { on } from '../../shared/events.js'
import { agenciesApi } from '../agencies/agenciesApi.js'

// One agency with its notes, plus its activity timeline (10 per page, newest first).
export function useAgencyDetail(id) {
  const [agency, setAgency] = useState(null)
  const [error, setError] = useState(null)
  const [activity, setActivity] = useState({ items: [], page: 0, totalPages: 1, total: 0 })

  const loadActivity = useCallback(
    async (page = 1) => {
      const data = await agenciesApi.activity(id, page)
      setActivity((prev) => ({
        items: page === 1 ? data.activity : [...prev.items, ...data.activity],
        page: data.page,
        totalPages: data.totalPages,
        total: data.total,
      }))
    },
    [id],
  )

  useEffect(() => {
    setAgency(null)
    setError(null)
    agenciesApi
      .get(id)
      .then((data) => setAgency(data.agency))
      .catch((err) => setError(err))
    loadActivity(1).catch(() => {})
  }, [id, loadActivity])

  // Changes made from the drawer or the board arrive here too. Saved changes that add
  // to the timeline (stage moves, edits, owner changes) reload its first page.
  useEffect(
    () =>
      on('agency-updated', ({ agency: changed, landed, refresh }) => {
        if (changed.id !== id) return
        setAgency((prev) => (prev ? { ...prev, ...changed, notes: prev.notes } : prev))
        if (landed || refresh) loadActivity(1).catch(() => {})
      }),
    [id, loadActivity],
  )

  const loadOlder = () => loadActivity(activity.page + 1)
  return { agency, setAgency, error, activity, loadOlder }
}
