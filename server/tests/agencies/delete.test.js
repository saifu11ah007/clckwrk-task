import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'

const app = createApp()
let team, alisAgency

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  alisAgency = await insertAgency(team.ali, { website: 'ali.io' })
})
afterAll(closeTestDb)

describe('DELETE /api/agencies/:id', () => {
  it('lets the owner delete their agency', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.delete(`/api/agencies/${alisAgency.id}`)

    expect(res.status).toBe(204)
    expect(await Agency.findById(alisAgency.id)).toBeNull()
    expect((await ali.get(`/api/agencies/${alisAgency.id}`)).status).toBe(404)
  })

  it('gives another associate 404 and keeps the agency', async () => {
    const sara = await loginAs(app, 'sara@example.com')
    const res = await sara.delete(`/api/agencies/${alisAgency.id}`)

    expect(res.status).toBe(404)
    expect(await Agency.findById(alisAgency.id)).not.toBeNull()
  })

  it('lets a lead delete anyone’s agency', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina.delete(`/api/agencies/${alisAgency.id}`)

    expect(res.status).toBe(204)
    expect(await Agency.findById(alisAgency.id)).toBeNull()
  })

  it('frees the website so it can be added again', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.delete(`/api/agencies/${alisAgency.id}`)

    const res = await ali.post('/api/agencies').send({ name: 'Back again', website: 'ali.io' })
    expect(res.status).toBe(201)
  })

  it('gives 404 for an agency that is already gone or a malformed id', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.delete(`/api/agencies/${alisAgency.id}`)

    expect((await ali.delete(`/api/agencies/${alisAgency.id}`)).status).toBe(404)
    expect((await ali.delete('/api/agencies/not-an-id')).status).toBe(404)
  })

  it('needs a logged-in user', async () => {
    const res = await request(app).delete(`/api/agencies/${alisAgency.id}`)
    expect(res.status).toBe(401)
  })
})
