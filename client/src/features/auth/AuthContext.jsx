import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { SESSION_ENDED_EVENT } from '../../shared/api.js'
import { authApi } from './authApi.js'

const AuthContext = createContext(null)

// Who is signed in. On load it asks the server (GET /api/auth/me); the cookie itself
// is httpOnly, so the page can never read it. A 401 later means the session ended.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [sessionEnded, setSessionEnded] = useState(false)
  const userRef = useRef(null)

  const applyUser = useCallback((next) => {
    userRef.current = next
    setUser(next)
  }, [])

  useEffect(() => {
    authApi
      .me()
      .then((data) => applyUser(data.user))
      .catch(() => applyUser(null))
      .finally(() => setChecking(false))
  }, [applyUser])

  useEffect(() => {
    const onEnded = () => {
      if (userRef.current) setSessionEnded(true) // only if we thought we were signed in
    }
    window.addEventListener(SESSION_ENDED_EVENT, onEnded)
    return () => window.removeEventListener(SESSION_ENDED_EVENT, onEnded)
  }, [])

  const signIn = useCallback(
    async (email, password) => {
      const data = await authApi.login(email, password)
      setSessionEnded(false)
      applyUser(data.user)
      return data.user
    },
    [applyUser],
  )

  const signOut = useCallback(async () => {
    await authApi.logout().catch(() => {})
    applyUser(null)
  }, [applyUser])

  // After "Sign in again": forget the old user and go to the sign-in page.
  const resetSession = useCallback(() => {
    setSessionEnded(false)
    applyUser(null)
  }, [applyUser])

  const value = {
    user,
    checking,
    isLead: user?.role === 'lead',
    sessionEnded,
    signIn,
    signOut,
    resetSession,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
