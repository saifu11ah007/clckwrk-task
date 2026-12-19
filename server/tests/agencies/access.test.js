// The access rule from the brief: an associate sees and changes only their own
// agencies, a lead reaches everyone's, and asking for someone else's gives 404.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency, readAgency } from '../helpers/agencies.js'

const app = createApp()
let team, alisAgency, sarasAgency

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  alisAgency = await insertAgency(team.ali, { name: 'Ali Studio' })
  sarasAgency = await insertAgency(team.sara, { name: 'Sara Studio' })
})
afterAll(closeTestDb)

describe('an associate and another associate’s agency', () => {
  it('cannot read it by id (404)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.get(`/api/agencies/${sarasAgency.id}`)

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Not found' })
  })

  it('cannot change it (404), and nothing changes in the database', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${sarasAgency.id}`).send({ name: 'Taken over' })

    expect(res.status).toBe(404)
    const stored = await readAgency(sarasAgency.id)
    expect(stored.name).toBe('Sara Studio')
  })

  it('cannot read its activity (404)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.get(`/api/agencies/${sarasAgency.id}/activity`)
    expect(res.status).toBe(404)
  })

  it('does not see it in the list', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.get('/api/agencies')

    expect(res.status).toBe(200)
    expect(res.body.agencies.map((agency) => agency.name)).toEqual(['Ali Studio'])
  })

  it('gets the same 404 for a malformed id and a missing one', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const malformed = await ali.get('/api/agencies/not-an-id')
    const missing = await ali.get('/api/agencies/000000000000000000000000')

    expect(malformed.status).toBe(404)
    expect(missing.status).toBe(404)
    expect(malformed.body).toEqual(missing.body)
  })
})

describe('an associate and their own agency', () => {
  it('can read and change it', async () => {
    const ali = await loginAs(app, 'ali@example.com')

    const read = await ali.get(`/api/agencies/${alisAgency.id}`)
    expect(read.status).toBe(200)

    const edit = await ali.patch(`/api/agencies/${alisAgency.id}`).send({ name: 'Ali Studio 2' })
    expect(edit.status).toBe(200)
    expect(edit.body.agency.name).toBe('Ali Studio 2')
  })
})

describe('a lead', () => {
  it('sees every associate’s agencies in the list', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina.get('/api/agencies')

    const names = res.body.agencies.map((agency) => agency.name).sort()
    expect(names).toEqual(['Ali Studio', 'Sara Studio'])
  })

  it('can read and change another associate’s agency', async () => {
    const hina = await loginAs(app, 'hina@example.com')

    const read = await hina.get(`/api/agencies/${sarasAgency.id}`)
    expect(read.status).toBe(200)
    expect(read.body.agency.owner).toEqual({ id: team.sara.id, name: 'Sara Malik' })

    const edit = await hina.patch(`/api/agencies/${sarasAgency.id}`).send({ contactName: 'Zara' })
    expect(edit.status).toBe(200)
    expect((await readAgency(sarasAgency.id)).contactName).toBe('Zara')
  })
})
