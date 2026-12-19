// Every edit of an agency's details is recorded in its activity timeline.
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
  agency = await insertAgency(team.ali, {
    name: 'Pixel Forge',
    website: 'pixelforge.io',
    contactName: 'Zara',
  })
})
afterAll(closeTestDb)

async function latestActivity(agent) {
  const res = await agent.get(`/api/agencies/${agency.id}/activity`)
  return res.body.activity[0]
}

describe('activity for edits', () => {
  it('records who changed what, from and to (in form-field order)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ contactName: 'Omar', country: 'PK' })

    expect(await latestActivity(ali)).toMatchObject({
      type: 'updated',
      by: { id: team.ali.id, name: 'Ali Raza' },
      changes: [
        { field: 'country', from: null, to: 'PK' },
        { field: 'contactName', from: 'Zara', to: 'Omar' },
      ],
    })
  })

  it('lists only the fields that really changed', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ name: 'Pixel Forge', contactName: 'Omar' })

    const entry = await latestActivity(ali)
    expect(entry.changes).toEqual([{ field: 'contactName', from: 'Zara', to: 'Omar' }])
  })

  it('records nothing when the edit changes nothing', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({ name: 'Pixel Forge' })

    expect(res.status).toBe(200)
    expect((await readAgency(agency.id)).activity).toHaveLength(1)
  })

  it('records clearing a field as a change to null', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ contactName: '' })

    const entry = await latestActivity(ali)
    expect(entry.changes).toEqual([{ field: 'contactName', from: 'Zara', to: null }])
  })

  it('records a website change and moves the duplicate key with it', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ website: 'https://pixelforge.com' })

    const entry = await latestActivity(ali)
    expect(entry.changes).toEqual([
      { field: 'website', from: 'pixelforge.io', to: 'https://pixelforge.com' },
    ])
    expect((await readAgency(agency.id)).websiteKey).toBe('pixelforge.com')
  })

  it('names the lead when a lead makes the edit', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    await hina.patch(`/api/agencies/${agency.id}`).send({ name: 'Pixel Forge Ltd' })

    const entry = await latestActivity(hina)
    expect(entry.by).toEqual({ id: team.hina.id, name: 'Hina Qureshi' })
  })

  it('records nothing when the edit is refused as a duplicate', async () => {
    await insertAgency(team.sara, { website: 'taken.io' })
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.patch(`/api/agencies/${agency.id}`).send({ website: 'taken.io' })

    expect(res.status).toBe(409)
    const stored = await readAgency(agency.id)
    expect(stored.activity).toHaveLength(1)
    expect(stored.website).toBe('pixelforge.io')
  })
})
