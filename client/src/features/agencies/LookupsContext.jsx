import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { agenciesApi } from './agenciesApi.js'

const LookupsContext = createContext(null)

// Lists loaded once after sign-in: countries (everyone) and users (leads only,
// for the owner filter and owner pickers; associates get 403 so it is skipped).
export function LookupsProvider({ children }) {
  const { user, isLead } = useAuth()
  const [countries, setCountries] = useState([])
  const [users, setUsers] = useState([])

  useEffect(() => {
    agenciesApi.countries().then((data) => setCountries(data.countries)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isLead) return
    agenciesApi.users().then((data) => setUsers(data.users)).catch(() => {})
  }, [isLead])

  const value = useMemo(() => {
    const names = new Map(countries.map((c) => [c.code, c.name]))
    // A lead may give an agency to any associate or keep it.
    const ownerChoices = users.filter((u) => u.role === 'associate' || u.id === user?.id)
    return {
      countries,
      users,
      ownerChoices,
      countryName: (code) => (code ? names.get(code) ?? code : 'No country'),
    }
  }, [countries, users, user])

  return <LookupsContext.Provider value={value}>{children}</LookupsContext.Provider>
}

export function useLookups() {
  return useContext(LookupsContext)
}
