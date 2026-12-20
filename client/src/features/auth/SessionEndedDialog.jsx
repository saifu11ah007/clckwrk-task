import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import Dialog from '../../shared/ui/Dialog.jsx'

// Shown on any 401 after sign-in (30 minutes idle, or the cookie was cleared).
export default function SessionEndedDialog() {
  const { sessionEnded, resetSession } = useAuth()
  const navigate = useNavigate()
  if (!sessionEnded) return null

  function signInAgain() {
    resetSession()
    navigate('/login', { replace: true })
  }

  return (
    <Dialog label="Session ended" role="alertdialog">
      <span className="ot-hand ot-hand--sm" style={{ alignSelf: 'flex-start' }}>you took a long break</span>
      <h2 className="ot-dialog-title">Your session ended</h2>
      <p style={{ margin: 0 }}>
        Nothing happened for 30 minutes, so you were signed out. Everything you saved is still there.
      </p>
      <div className="ot-dialog-actions">
        <button type="button" className="ot-btn ot-btn--primary ot-btn--md" onClick={signInAgain} autoFocus>
          Sign in again
        </button>
      </div>
    </Dialog>
  )
}
