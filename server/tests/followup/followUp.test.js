// SRS FR-5.3: one follow-up date and time per agency, which can be set, changed or cleared.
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
  agency = await insertAgency(team.ali)
})
afterAll(closeTestDb)

function setFollowUp(agent, followUpAt) {
  return agent.patch(`/api/agencies/${agency.id}/follow-up`).send({ followUpAt })
}

describe('PATCH /api/agencies/:id/follow-up', () => {
  it('stores a date and time given with a time zone, in UTC', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await setFollowUp(ali, '2030-01-01T10:00:00+05:00')

    expect(res.status).toBe(200)
    expect(res.body.agency.followUpAt).toBe('2030-01-01T05:00:00.000Z')
    expect((await readAgency(agency.id)).followUpAt.toISOString()).toBe('2030-01-01T05:00:00.000Z')
  })

  it('allows a time in the past, to log a missed follow-up', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await setFollowUp(ali, '2026-01-01T09:00:00Z')

    expect(res.status).toBe(200)
  })

  it('clears the follow-up with null', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await setFollowUp(ali, '2030-01-01T10:00:00Z')
    const res = await setFollowUp(ali, null)

    expect(res.body.agency.followUpAt).toBeNull()
    expect((await readAgency(agency.id)).followUpAt).toBeNull()
  })

  it('rejects a date without a time, a time without a zone, text and a missing value', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    for (const value of ['2030-01-01', '2030-01-01T10:00:00', 'tomorrow', undefined]) {
      const res = await setFollowUp(ali, value)
      expect(res.status).toBe(400)
    }
    expect((await readAgency(agency.id)).followUpAt).toBeNull()
  })

  it('gives another associate 404 and lets a lead set it', async () => {
    const sara = await loginAs(app, 'sara@example.com')
    expect((await setFollowUp(sara, '2030-01-01T10:00:00Z')).status).toBe(404)

    const hina = await loginAs(app, 'hina@example.com')
    expect((await setFollowUp(hina, '2030-01-01T10:00:00Z')).status).toBe(200)
  })

  it('cannot be set through the general edit route', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await ali.patch(`/api/agencies/${agency.id}`).send({ followUpAt: '2030-01-01T10:00:00Z' })

    expect((await readAgency(agency.id)).followUpAt).toBeNull()
  })
})
