import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { csvFrom, uploadCsv } from '../helpers/csv.js'

const app = createApp()
let team
const twoRows = csvFrom('One,one.io,,,', 'Two,two.io,,,')

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
})
afterAll(closeTestDb)

async function ownersOfImported() {
  const agencies = await Agency.find().lean()
  return [...new Set(agencies.map((agency) => String(agency.owner)))]
}

describe('who owns imported agencies', () => {
  it('an associate owns their own import', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await uploadCsv(ali, twoRows)

    expect(await ownersOfImported()).toEqual([team.ali.id])
  })

  it('an associate cannot import into someone else’s name', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(ali, twoRows, { owner: team.sara.id })

    expect(res.body.added).toBe(2)
    expect(await ownersOfImported()).toEqual([team.ali.id])
  })

  it('a lead can import the whole file for one associate', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    await uploadCsv(hina, twoRows, { owner: team.sara.id })

    expect(await ownersOfImported()).toEqual([team.sara.id])
    const stored = await Agency.findOne({ name: 'One' }).lean()
    expect(String(stored.createdBy)).toBe(team.hina.id)
  })

  it('the imported agencies show up for that associate only', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    await uploadCsv(hina, twoRows, { owner: team.sara.id })

    const sara = await loginAs(app, 'sara@example.com')
    const ali = await loginAs(app, 'ali@example.com')
    expect((await sara.get('/api/agencies')).body.agencies).toHaveLength(2)
    expect((await ali.get('/api/agencies')).body.agencies).toHaveLength(0)
  })

  it('a lead owns the import when no owner is picked', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    await uploadCsv(hina, twoRows, { owner: '' })

    expect(await ownersOfImported()).toEqual([team.hina.id])
  })

  it('a lead cannot pick an unknown or malformed owner, and nothing is saved', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const unknown = await uploadCsv(hina, twoRows, { owner: '000000000000000000000000' })
    const malformed = await uploadCsv(hina, twoRows, { owner: 'sara' })

    expect(unknown.status).toBe(400)
    expect(malformed.status).toBe(400)
    expect(await Agency.countDocuments()).toBe(0)
  })
})
