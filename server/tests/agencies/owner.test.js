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

function reassign(agent, owner, agencyId = agency.id) {
  return agent.patch(`/api/agencies/${agencyId}/owner`).send({ owner })
}

describe('PATCH /api/agencies/:id/owner', () => {
  it('lets a lead move an agency to another associate', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await reassign(hina, team.sara.id)

    expect(res.status).toBe(200)
    expect(res.body.agency.owner).toEqual({ id: team.sara.id, name: 'Sara Malik' })
  })

  it('records the change in the activity timeline', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    await reassign(hina, team.sara.id)

    const res = await hina.get(`/api/agencies/${agency.id}/activity`)
    expect(res.body.total).toBe(2)
    expect(res.body.activity[0]).toMatchObject({
      type: 'owner',
      by: { id: team.hina.id, name: 'Hina Qureshi' },
      fromOwner: { id: team.ali.id, name: 'Ali Raza' },
      toOwner: { id: team.sara.id, name: 'Sara Malik' },
    })
    expect(res.body.activity[1]).toMatchObject({ type: 'created', fromStage: null, toStage: 'found' })
  })

  it('moves access with ownership: the old owner gets 404, the new one sees it', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    await reassign(hina, team.sara.id)

    const ali = await loginAs(app, 'ali@example.com')
    const sara = await loginAs(app, 'sara@example.com')
    expect((await ali.get(`/api/agencies/${agency.id}`)).status).toBe(404)
    expect((await sara.get(`/api/agencies/${agency.id}`)).status).toBe(200)
  })

  it('lets a lead take an agency for themselves', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await reassign(hina, team.hina.id)

    expect(res.body.agency.owner.id).toBe(team.hina.id)
  })

  it('records nothing when the owner stays the same', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await reassign(hina, team.ali.id)

    expect(res.status).toBe(200)
    expect((await readAgency(agency.id)).activity).toHaveLength(1)
  })

  it('refuses an associate with 403, even for their own agency', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await reassign(ali, team.sara.id)

    expect(res.status).toBe(403)
    expect(String((await readAgency(agency.id)).owner)).toBe(team.ali.id)
  })

  it('refuses an owner who is not an associate or the lead', async () => {
    const hina = await loginAs(app, 'hina@example.com')

    const missing = await reassign(hina, '000000000000000000000000')
    const malformed = await reassign(hina, 'sara')

    expect(missing.status).toBe(400)
    expect(malformed.status).toBe(400)
  })

  it('gives 404 for an agency that does not exist', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await reassign(hina, team.sara.id, '000000000000000000000000')

    expect(res.status).toBe(404)
  })
})
