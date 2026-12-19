import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createUser, getSessionCookie, TEST_PASSWORD } from '../helpers/users.js'

const app = createApp()

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  await createUser({ name: 'Ali Raza', email: 'ali@example.com' })
})
afterAll(closeTestDb)

function postLogin(body) {
  return request(app).post('/api/auth/login').send(body)
}

describe('POST /api/auth/login', () => {
  it('logs in with the right email and password', async () => {
    const res = await postLogin({ email: 'ali@example.com', password: TEST_PASSWORD })

    expect(res.status).toBe(200)
    expect(res.body.user).toMatchObject({
      name: 'Ali Raza',
      email: 'ali@example.com',
      role: 'associate',
    })
    expect(res.body.user.id).toBeTypeOf('string')
    expect(res.body.user).not.toHaveProperty('passwordHash')
  })

  it('sets an httpOnly, SameSite=Lax session cookie', async () => {
    const res = await postLogin({ email: 'ali@example.com', password: TEST_PASSWORD })
    const cookie = getSessionCookie(res)

    expect(cookie).not.toBeNull()
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Lax')
  })

  it('ignores letter case and spaces in the email', async () => {
    const res = await postLogin({ email: '  ALI@Example.com ', password: TEST_PASSWORD })
    expect(res.status).toBe(200)
  })

  it('rejects a wrong password without setting a cookie', async () => {
    const res = await postLogin({ email: 'ali@example.com', password: 'wrong' })

    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Invalid email or password')
    expect(getSessionCookie(res)).toBeNull()
  })

  it('gives the same answer for an unknown email', async () => {
    const res = await postLogin({ email: 'nobody@example.com', password: TEST_PASSWORD })

    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Invalid email or password')
  })

  it('lists the missing fields', async () => {
    const res = await postLogin({})

    expect(res.status).toBe(400)
    const fields = res.body.details.map((issue) => issue.field)
    expect(fields).toEqual(['email', 'password'])
  })

  it('rejects an email that is not an email', async () => {
    const res = await postLogin({ email: 'not-an-email', password: 'x' })

    expect(res.status).toBe(400)
    expect(res.body.details[0]).toEqual({ field: 'email', message: 'Enter a valid email' })
  })

  it('rejects a body that is not valid JSON', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad json')

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Invalid JSON')
  })
})
