import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'

const app = createApp()

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  await createTeam()
})
afterAll(closeTestDb)

describe('GET /api/countries', () => {
  it('returns all 249 ISO countries with code and name', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.get('/api/countries')

    expect(res.status).toBe(200)
    expect(res.body.countries).toHaveLength(249)
    expect(res.body.countries).toContainEqual({ code: 'PK', name: 'Pakistan' })
    expect(res.body.countries).toContainEqual({ code: 'GB', name: 'United Kingdom' })
  })

  it('is sorted by name, ready for a dropdown', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const names = (await ali.get('/api/countries')).body.countries.map((country) => country.name)

    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })

  it('needs a logged-in user', async () => {
    const res = await request(app).get('/api/countries')
    expect(res.status).toBe(401)
  })
})
