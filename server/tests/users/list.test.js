import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { ROLES } from '../../src/modules/users/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createUser, loginAs } from '../helpers/users.js'

const app = createApp()

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  await createUser({ name: 'Sara Malik', email: 'sara@example.com' })
  await createUser({ name: 'Ali Raza', email: 'ali@example.com' })
  await createUser({ name: 'Hina Qureshi', email: 'hina@example.com', role: ROLES.LEAD })
})
afterAll(closeTestDb)

describe('GET /api/users', () => {
  it('gives a lead every user, sorted by name', async () => {
    const lead = await loginAs(app, 'hina@example.com')
    const res = await lead.get('/api/users')

    expect(res.status).toBe(200)
    expect(res.body.users.map((user) => user.name)).toEqual([
      'Ali Raza',
      'Hina Qureshi',
      'Sara Malik',
    ])
  })

  it('returns only safe fields', async () => {
    const lead = await loginAs(app, 'hina@example.com')
    const res = await lead.get('/api/users')

    for (const user of res.body.users) {
      expect(user).toHaveProperty('id')
      expect(user).toHaveProperty('role')
      expect(user).not.toHaveProperty('passwordHash')
      expect(user).not.toHaveProperty('_id')
    }
  })

  it('refuses an associate with 403', async () => {
    const associate = await loginAs(app, 'ali@example.com')
    const res = await associate.get('/api/users')

    expect(res.status).toBe(403)
    expect(res.body.error).toBe('You do not have permission to do this')
  })

  it('refuses a visitor who is not logged in with 401', async () => {
    const res = await request(app).get('/api/users')
    expect(res.status).toBe(401)
  })
})
