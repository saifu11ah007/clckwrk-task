import { HttpError } from '../../shared/httpError.js'
import { readSessionUserId, startSession } from './session.js'
import { findUserById } from './auth.service.js'

// Blocks the request unless a valid session cookie belongs to an existing user.
// On success it sets req.user and renews the session for another idle period.
export async function requireAuth(req, res, next) {
  const userId = readSessionUserId(req)
  if (!userId) {
    throw new HttpError(401, 'Not logged in')
  }

  // The role is read from the database, not the token, so role changes apply at once.
  const user = await findUserById(userId)
  if (!user) {
    throw new HttpError(401, 'Not logged in')
  }

  req.user = user
  startSession(res, user.id)
  next()
}
