import request from 'supertest'
import { User, ROLES } from '../../src/modules/users/index.js'
import { hashPassword } from '../../src/modules/auth/index.js'

export const TEST_PASSWORD = 'Password123!'

export async function createUser({ name, email, role = ROLES.ASSOCIATE }) {
  const passwordHash = await hashPassword(TEST_PASSWORD)
  const user = await User.create({ name, email, role, passwordHash })
  return user.toJSON()
}

// The standard cast: two associates (Ali, Sara) and one lead (Hina).
export async function createTeam() {
  const ali = await createUser({ name: 'Ali Raza', email: 'ali@example.com' })
  const sara = await createUser({ name: 'Sara Malik', email: 'sara@example.com' })
  const hina = await createUser({ name: 'Hina Qureshi', email: 'hina@example.com', role: ROLES.LEAD })
  return { ali, sara, hina }
}

// Returns a supertest agent that keeps the session cookie between requests.
export async function loginAs(app, email) {
  const agent = request.agent(app)
  await agent.post('/api/auth/login').send({ email, password: TEST_PASSWORD }).expect(200)
  return agent
}

// Reads the session cookie line out of a response's Set-Cookie header.
export function getSessionCookie(response) {
  const cookies = response.headers['set-cookie'] ?? []
  return cookies.find((cookie) => cookie.startsWith('session=')) ?? null
}
