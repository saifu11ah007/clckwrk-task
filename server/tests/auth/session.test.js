import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import { createApp } from '../../src/app.js'
import { config } from '../../src/config.js'
import { User } from '../../src/modules/users/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createUser, loginAs, getSessionCookie } from '../helpers/users.js'

const app = createApp()
let ali

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  ali = await createUser({ name: 'Ali Raza', email: 'ali@example.com' })
})
afterAll(closeTestDb)

function meWithToken(token) {
  return request(app).get('/api/auth/me').set('Cookie', `session=${token}`)
}

describe('GET /api/auth/me', () => {
  it('returns 401 without a session cookie', async () => {
    const res = await request(app).get('/api/auth/me')

    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Not logged in')
  })

  it('returns the logged-in user', async () => {
    const agent = await loginAs(app, 'ali@example.com')
    const res = await agent.get('/api/auth/me')

    expect(res.status).toBe(200)
    expect(res.body.user).toMatchObject({ id: ali.id, email: 'ali@example.com' })
    expect(res.body.user).not.toHaveProperty('passwordHash')
  })

  it('renews the session cookie on every request', async () => {
    const agent = await loginAs(app, 'ali@example.com')
    const res = await agent.get('/api/auth/me')

    const cookie = getSessionCookie(res)
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain(`Max-Age=${config.sessionMinutes * 60}`)
  })

  it('rejects a token signed with another secret', async () => {
    const forged = jwt.sign({}, 'not-the-real-secret', { subject: ali.id })
    const res = await meWithToken(forged)

    expect(res.status).toBe(401)
  })

  it('rejects an expired token', async () => {
    const expired = jwt.sign({}, config.jwtSecret, { subject: ali.id, expiresIn: -10 })
    const res = await meWithToken(expired)

    expect(res.status).toBe(401)
  })

  it('rejects a valid token for a user who no longer exists', async () => {
    const agent = await loginAs(app, 'ali@example.com')
    await User.deleteOne({ email: 'ali@example.com' })

    const res = await agent.get('/api/auth/me')
    expect(res.status).toBe(401)
  })

  it('reads the role from the database, so a changed role applies at once', async () => {
    const agent = await loginAs(app, 'ali@example.com')
    await User.updateOne({ email: 'ali@example.com' }, { role: 'lead' })

    const res = await agent.get('/api/auth/me')
    expect(res.body.user.role).toBe('lead')
  })
})

describe('POST /api/auth/logout', () => {
  it('clears the cookie so the next request is not logged in', async () => {
    const agent = await loginAs(app, 'ali@example.com')

    const logoutRes = await agent.post('/api/auth/logout')
    expect(logoutRes.status).toBe(204)
    expect(getSessionCookie(logoutRes)).toContain('Expires=Thu, 01 Jan 1970')

    const meRes = await agent.get('/api/auth/me')
    expect(meRes.status).toBe(401)
  })

  it('works even when not logged in', async () => {
    const res = await request(app).post('/api/auth/logout')
    expect(res.status).toBe(204)
  })
})
