import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'

const app = createApp()
let team

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  await insertAgency(team.ali, { website: 'https://acme.io' })
})
afterAll(closeTestDb)

async function addAs(email, website) {
  const agent = await loginAs(app, email)
  return agent.post('/api/agencies').send({ name: 'Copy', website })
}

describe('duplicate websites', () => {
  it('tells the owner it is already theirs', async () => {
    const res = await addAs('ali@example.com', 'acme.io')

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Already in your agencies')
  })

  it('tells another associate only that someone else has it', async () => {
    const res = await addAs('sara@example.com', 'acme.io')

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Already owned by someone else')
  })

  it('tells a lead who owns it', async () => {
    const res = await addAs('hina@example.com', 'acme.io')

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Already owned by Ali Raza')
  })

  it.each([
    'acme.io',
    'ACME.IO',
    'www.acme.io',
    'http://www.acme.io/',
    'https://acme.io/?utm=newsletter',
    'acme.io/#contact',
    '  acme.io//  ',
  ])('treats "%s" as the same website', async (website) => {
    const res = await addAs('sara@example.com', website)
    expect(res.status).toBe(409)
  })

  it('treats a different path as a different website', async () => {
    const res = await addAs('sara@example.com', 'acme.io/uk')
    expect(res.status).toBe(201)
  })

  it('refuses an edit that would copy another agency’s website', async () => {
    const own = await insertAgency(team.sara, { website: 'sara.io' })
    const sara = await loginAs(app, 'sara@example.com')
    const res = await sara.patch(`/api/agencies/${own.id}`).send({ website: 'www.acme.io' })

    expect(res.status).toBe(409)
    expect(res.body.error).toBe('Already owned by someone else')
  })

  it('never stores two agencies with the same key, even when requests race', async () => {
    const sara = await loginAs(app, 'sara@example.com')
    const attempts = Array.from({ length: 5 }, () =>
      sara.post('/api/agencies').send({ name: 'Race', website: 'race.io' }),
    )
    const statuses = (await Promise.all(attempts)).map((res) => res.status).sort()

    expect(statuses).toEqual([201, 409, 409, 409, 409])
    expect(await Agency.countDocuments({ websiteKey: 'race.io' })).toBe(1)
  })
})
