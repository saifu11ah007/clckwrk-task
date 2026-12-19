// Imported directly (not via users/index.js) because the users module also imports auth.
import { User } from '../users/user.model.js'
import { HttpError } from '../../shared/httpError.js'
import { checkPassword } from './password.js'

// Same message for unknown email and wrong password, so it can't reveal which emails exist.
const INVALID_LOGIN = 'Invalid email or password'

export async function verifyCredentials(email, password) {
  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user) {
    throw new HttpError(401, INVALID_LOGIN)
  }

  const passwordMatches = await checkPassword(password, user.passwordHash)
  if (!passwordMatches) {
    throw new HttpError(401, INVALID_LOGIN)
  }

  return user.toJSON()
}

export async function findUserById(id) {
  const user = await User.findById(id)
  return user ? user.toJSON() : null
}
