import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency, readAgency } from '../helpers/agencies.js'

const app = createApp()
let team, agency

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  agency = await insertAgency(team.ali, { name: 'Old Name', website: 'old.io' })
})
afterAll(closeTestDb)

describe('PATCH /api/agencies/:id', () => {
  it('changes only the fields that are sent', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({ contactName: 'Omar' })

    expect(res.status).toBe(200)
    expect(res.body.agency).toMatchObject({ name: 'Old Name', contactName: 'Omar' })
  })

  it('updates the website key when the website changes', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ website: 'https://www.New.io/' })

    const stored = await readAgency(agency.id)
    expect(stored.website).toBe('https://www.New.io/')
    expect(stored.websiteKey).toBe('new.io')
  })

  it('allows saving the same website written differently', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({ website: 'HTTP://OLD.IO/' })

    expect(res.status).toBe(200)
  })

  it('clears an optional field with an empty string', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ contactName: 'Omar' })
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({ contactName: '' })

    expect(res.body.agency.contactName).toBeNull()
  })

  it('does not let the body change stage, owner or activity', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({
      name: 'New Name',
      stage: 'client',
      owner: team.sara.id,
      activity: [],
    })

    expect(res.status).toBe(200)
    const stored = await readAgency(agency.id)
    expect(stored.stage).toBe('found')
    expect(String(stored.owner)).toBe(team.ali.id)
    // Only the name edit is recorded; the ignored fields leave no trace.
    expect(stored.activity.map((entry) => entry.type)).toEqual(['created', 'updated'])
    expect(stored.activity[1].changes).toEqual([{ field: 'name', from: 'Old Name', to: 'New Name' }])
  })

  it('rejects an empty update', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({})

    expect(res.status).toBe(400)
    expect(res.body.details[0].message).toBe('Nothing to update')
  })

  it('rejects an empty name', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({ name: '   ' })

    expect(res.status).toBe(400)
  })
})
