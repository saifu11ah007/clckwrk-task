// SRS TC-11: the overdue view lists active agencies whose follow-up has passed,
// oldest first, and follows the access rule.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'

const app = createApp()
const HOUR = 60 * 60 * 1000
let team

function hoursFromNow(hours) {
  return new Date(Date.now() + hours * HOUR)
}

function names(res) {
  return res.body.agencies.map((agency) => agency.name)
}

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  const { ali, sara } = team

  await insertAgency(ali, { name: 'Ali late', stage: 'contacted', followUpAt: hoursFromNow(-5) })
  await insertAgency(ali, { name: 'Ali very late', stage: 'call', followUpAt: hoursFromNow(-48) })
  await insertAgency(ali, { name: 'Ali future', stage: 'replied', followUpAt: hoursFromNow(24) })
  await insertAgency(ali, { name: 'Ali client', stage: 'client', followUpAt: hoursFromNow(-10) })
  await insertAgency(ali, { name: 'Ali lost', stage: 'lost', followUpAt: hoursFromNow(-10) })
  await insertAgency(ali, { name: 'Ali none', stage: 'found' })
  await insertAgency(sara, { name: 'Sara late', stage: 'found', followUpAt: hoursFromNow(-20) })
})
afterAll(closeTestDb)

describe('GET /api/agencies/overdue', () => {
  it('lists only active, past follow-ups, oldest first, for the associate', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.get('/api/agencies/overdue')

    expect(res.status).toBe(200)
    expect(names(res)).toEqual(['Ali very late', 'Ali late'])
    expect(res.body).toMatchObject({ page: 1, pageSize: 20, total: 2, totalPages: 1 })
  })

  it('shows another associate only their own', async () => {
    const sara = await loginAs(app, 'sara@example.com')
    expect(names(await sara.get('/api/agencies/overdue'))).toEqual(['Sara late'])
  })

  it('shows a lead everyone’s, oldest first', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina.get('/api/agencies/overdue')

    expect(names(res)).toEqual(['Ali very late', 'Sara late', 'Ali late'])
  })

  it('drops an agency once it moves to client, and brings it back when reopened', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const [late] = (await ali.get('/api/agencies/overdue')).body.agencies

    await ali.patch(`/api/agencies/${late.id}/stage`).send({ from: 'call', to: 'client' })
    expect(names(await ali.get('/api/agencies/overdue'))).toEqual(['Ali late'])

    await ali.patch(`/api/agencies/${late.id}/stage`).send({ from: 'client', to: 'call' })
    expect(names(await ali.get('/api/agencies/overdue'))).toEqual(['Ali very late', 'Ali late'])
  })

  it('rejects a bad page and needs a login', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    expect((await ali.get('/api/agencies/overdue?page=0')).status).toBe(400)
    expect((await request(app).get('/api/agencies/overdue')).status).toBe(401)
  })
})
