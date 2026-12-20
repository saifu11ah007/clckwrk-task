import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import LoginBrand from './LoginBrand.jsx'
import Loader from '../../shared/ui/Loader.jsx'

export default function LoginPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await signIn(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      // The server's words, e.g. "Invalid email or password" or "Enter a valid email".
      setError({ id: Date.now(), text: err.details?.[0]?.message ?? err.message })
      setBusy(false)
    }
  }

  return (
    <div className="ot-login">
      <LoginBrand />
      <div className="ot-login-form">
        <form onSubmit={submit} className="ot-enter" style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 18, animationDelay: '.1s' }}>
          <div>
            <h2 className="ot-display" style={{ fontSize: 40 }}>Sign in</h2>
            <p className="ot-help" style={{ marginTop: 4 }}>Use the email and password for your account.</p>
          </div>
          <label className="ot-field">
            <span className="ot-label">Email</span>
            <input className="ot-input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="ot-field">
            <span className="ot-label">Password</span>
            <input className="ot-input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && (
            <div key={error.id} className="ot-alert ot-alert--error ot-shake" role="alert">
              <div className="ot-alert-body">
                <span className="ot-alert-title">{error.text}</span>
              </div>
            </div>
          )}
          <button type="submit" className="ot-btn ot-btn--primary ot-btn--lg ot-btn--block" aria-busy={busy} disabled={busy}>
            {busy ? <><Loader />Signing in</> : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
