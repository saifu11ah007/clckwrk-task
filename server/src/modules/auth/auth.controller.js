import { verifyCredentials } from './auth.service.js'
import { startSession, endSession } from './session.js'

export async function login(req, res) {
  const user = await verifyCredentials(req.body.email, req.body.password)
  startSession(res, user.id)
  res.json({ user })
}

export function logout(req, res) {
  endSession(res)
  res.status(204).end()
}

export function me(req, res) {
  res.json({ user: req.user })
}
