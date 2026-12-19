import jwt from 'jsonwebtoken'
import { config } from '../../config.js'

export const SESSION_COOKIE = 'session'

function cookieOptions() {
  return {
    httpOnly: true, // page scripts cannot read the token
    sameSite: 'lax',
    secure: config.isProduction,
    path: '/',
  }
}

// Creates a fresh token and (re)sets the cookie, which also restarts the idle timer.
export function startSession(res, userId) {
  const token = jwt.sign({}, config.jwtSecret, {
    subject: String(userId),
    expiresIn: `${config.sessionMinutes}m`,
  })

  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions(),
    maxAge: config.sessionMinutes * 60 * 1000,
  })
}

export function endSession(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions())
}

// Returns the logged-in user's id, or null when the cookie is missing, invalid or expired.
export function readSessionUserId(req) {
  const token = req.cookies?.[SESSION_COOKIE]
  if (!token) return null

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
    return payload.sub
  } catch {
    return null
  }
}
