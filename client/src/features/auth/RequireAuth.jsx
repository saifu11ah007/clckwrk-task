import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import Loader from '../../shared/ui/Loader.jsx'

// Shows the app only to a signed-in user. The server still checks every request;
// this just keeps people on the sign-in page when there is no session.
export default function RequireAuth({ children }) {
  const { user, checking, sessionEnded } = useAuth()

  if (checking) {
    return (
      <div className="ot-center" aria-busy="true">
        <Loader />
        <span className="ot-mono">Checking your session</span>
      </div>
    )
  }
  // Keep the app on screen under the "session ended" dialog instead of jumping away.
  if (!user && !sessionEnded) return <Navigate to="/login" replace />
  return children
}
