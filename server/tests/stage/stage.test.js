// SRS TC-02, TC-05, TC-07, TC-08, TC-09, TC-13: moving an agency between stages.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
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
  agency = await insertAgency(team.ali) // starts in "found"
})
afterAll(closeTestDb)

function move(agent, from, to, agencyId = agency.id) {
  return agent.patch(`/api/agencies/${agencyId}/stage`).send({ from, to })
}

describe('PATCH /api/agencies/:id/stage', () => {
  it('moves the owner’s agency and records who, from, to and when (TC-07)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const before = Date.now()
    const res = await move(ali, 'found', 'contacted')

    expect(res.status).toBe(200)
    expect(res.body.agency.stage).toBe('contacted')

    const stored = await readAgency(agency.id)
    expect(stored.stage).toBe('contacted')
    expect(stored.activity).toHaveLength(2)
    const entry = stored.activity[1]
    expect(entry).toMatchObject({ type: 'stage', fromStage: 'found', toStage: 'contacted' })
    expect(String(entry.by)).toBe(team.ali.id)
    expect(entry.at.getTime()).toBeGreaterThanOrEqual(before - 1000)
  })

  it('records nothing when moving to the stage it is already in (TC-08)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await move(ali, 'found', 'found')

    expect(res.status).toBe(200)
    expect((await readAgency(agency.id)).activity).toHaveLength(1)
  })

  it('rejects an unknown stage and changes nothing (TC-09)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await move(ali, 'found', 'banana')

    expect(res.status).toBe(400)
    expect(res.body.details).toEqual([{ field: 'to', message: expect.stringContaining('found') }])
    const stored = await readAgency(agency.id)
    expect(stored.stage).toBe('found')
    expect(stored.activity).toHaveLength(1)
  })

  it('allows any stage to any other, forwards and backwards', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    expect((await move(ali, 'found', 'client')).status).toBe(200)
    expect((await move(ali, 'client', 'found')).status).toBe(200)
    expect((await move(ali, 'found', 'lost')).status).toBe(200)
  })

  it('refuses a move from a stage that is out of date, writing nothing (TC-13)', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await move(ali, 'found', 'contacted')
    const res = await move(ali, 'found', 'replied')

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Stage changed, please reload')
    const stored = await readAgency(agency.id)
    expect(stored.stage).toBe('contacted')
    expect(stored.activity).toHaveLength(2)
  })

  it('lets only one of two moves sent at the same time win', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const hina = await loginAs(app, 'hina@example.com')
    const results = await Promise.all([move(ali, 'found', 'lost'), move(hina, 'found', 'client')])

    expect(results.map((res) => res.status).sort()).toEqual([200, 409])
    expect((await readAgency(agency.id)).activity).toHaveLength(2)
  })

  it('gives another associate 404 and leaves the agency alone (TC-02)', async () => {
    const sara = await loginAs(app, 'sara@example.com')
    const res = await move(sara, 'found', 'contacted')

    expect(res.status).toBe(404)
    const stored = await readAgency(agency.id)
    expect(stored.stage).toBe('found')
    expect(stored.activity).toHaveLength(1)
  })

  it('lets a lead move anyone’s agency, recorded under the lead’s name (TC-05)', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await move(hina, 'found', 'call')

    expect(res.status).toBe(200)
    const activity = await hina.get(`/api/agencies/${agency.id}/activity`)
    expect(activity.body.activity[0]).toMatchObject({
      type: 'stage',
      by: { id: team.hina.id, name: 'Hina Qureshi' },
      fromStage: 'found',
      toStage: 'call',
    })
  })

  it('ignores extra fields such as owner in the body', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}/stage`).send({ from: 'found', to: 'call', owner: team.sara.id })

    expect(String((await readAgency(agency.id)).owner)).toBe(team.ali.id)
  })

  it('gives 404 for a malformed id and 401 without a login', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    expect((await move(ali, 'found', 'call', 'not-an-id')).status).toBe(404)
    expect((await move(request(app), 'found', 'call')).status).toBe(401)
  })
})
