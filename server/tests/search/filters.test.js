import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'

const app = createApp()
let team

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  await insertAgency(team.ali, { name: 'Pixel Forge', stage: 'contacted', country: 'PK' })
  await insertAgency(team.ali, { name: 'Pixelated Media', stage: 'client', country: 'GB' })
  await insertAgency(team.ali, { name: 'Northwind', stage: 'contacted', country: 'GB' })
  await insertAgency(team.sara, { name: 'Pixel Palace', stage: 'contacted', country: 'GB' })
  await insertAgency(team.sara, { name: 'Cedar Stone', stage: 'lost', country: 'DE' })
})
afterAll(closeTestDb)

async function namesFor(email, queryString) {
  const agent = await loginAs(app, email)
  const res = await agent.get(`/api/agencies?${queryString}`)
  expect(res.status).toBe(200)
  return res.body.agencies.map((agency) => agency.name).sort()
}

describe('search by name', () => {
  it('matches part of the name, ignoring case', async () => {
    expect(await namesFor('hina@example.com', 'q=PIXEL')).toEqual([
      'Pixel Forge',
      'Pixel Palace',
      'Pixelated Media',
    ])
  })

  it('treats symbols as plain text, not as a pattern', async () => {
    await insertAgency(team.ali, { name: 'A.B Studio (Lahore)' })

    expect(await namesFor('hina@example.com', 'q=A.B')).toEqual(['A.B Studio (Lahore)'])
    expect(await namesFor('hina@example.com', 'q=(Lahore')).toEqual(['A.B Studio (Lahore)'])
    expect(await namesFor('hina@example.com', 'q=.*')).toEqual([])
  })

  it('still only searches the associate’s own agencies', async () => {
    expect(await namesFor('ali@example.com', 'q=pixel')).toEqual(['Pixel Forge', 'Pixelated Media'])
  })
})

describe('filters', () => {
  it('filters by stage', async () => {
    expect(await namesFor('hina@example.com', 'stage=contacted')).toEqual([
      'Northwind',
      'Pixel Forge',
      'Pixel Palace',
    ])
  })

  it('filters by country, given as a code, a name or a short form', async () => {
    const expected = ['Northwind', 'Pixel Palace', 'Pixelated Media']
    expect(await namesFor('hina@example.com', 'country=GB')).toEqual(expected)
    expect(await namesFor('hina@example.com', 'country=united%20kingdom')).toEqual(expected)
    expect(await namesFor('hina@example.com', 'country=uk')).toEqual(expected)
  })

  it('lets a lead filter by owner', async () => {
    expect(await namesFor('hina@example.com', `owner=${team.sara.id}`)).toEqual([
      'Cedar Stone',
      'Pixel Palace',
    ])
  })

  it('ignores the owner filter from an associate, who still sees only their own', async () => {
    expect(await namesFor('ali@example.com', `owner=${team.sara.id}`)).toEqual([
      'Northwind',
      'Pixel Forge',
      'Pixelated Media',
    ])
  })

  it('combines every filter', async () => {
    const query = `q=pixel&stage=contacted&country=GB&owner=${team.sara.id}`
    expect(await namesFor('hina@example.com', query)).toEqual(['Pixel Palace'])
  })

  it('treats empty values as no filter', async () => {
    const all = await namesFor('hina@example.com', '')
    expect(await namesFor('hina@example.com', 'q=&stage=&country=&owner=&page=')).toEqual(all)
    expect(all).toHaveLength(5)
  })

  it('returns an empty page, not an error, when nothing matches', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina.get('/api/agencies?q=nothing-like-this')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ agencies: [], total: 0, page: 1, totalPages: 1 })
  })
})
