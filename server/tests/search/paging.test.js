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
  // 45 agencies for Ali, numbered in the order they were added
  for (let i = 1; i <= 45; i += 1) {
    await insertAgency(team.ali, { name: `Agency ${String(i).padStart(2, '0')}` })
  }
})
afterAll(closeTestDb)

async function getPage(queryString) {
  const ali = await loginAs(app, 'ali@example.com')
  return ali.get(`/api/agencies?${queryString}`)
}

describe('paging the agency list', () => {
  it('returns 20 per page with the totals, newest first', async () => {
    const res = await getPage('')

    expect(res.body).toMatchObject({ page: 1, pageSize: 20, total: 45, totalPages: 3 })
    expect(res.body.agencies).toHaveLength(20)
    expect(res.body.agencies[0].name).toBe('Agency 45')
    expect(res.body.agencies[19].name).toBe('Agency 26')
  })

  it('returns the next 20 on page 2 and the rest on page 3', async () => {
    const page2 = await getPage('page=2')
    const page3 = await getPage('page=3')

    expect(page2.body.agencies[0].name).toBe('Agency 25')
    expect(page3.body.agencies.map((agency) => agency.name)).toEqual([
      'Agency 05',
      'Agency 04',
      'Agency 03',
      'Agency 02',
      'Agency 01',
    ])
  })

  it('never repeats or misses an agency across pages', async () => {
    const pages = await Promise.all([1, 2, 3].map((page) => getPage(`page=${page}`)))
    const ids = pages.flatMap((res) => res.body.agencies.map((agency) => agency.id))

    expect(ids).toHaveLength(45)
    expect(new Set(ids).size).toBe(45)
  })

  it('returns an empty list past the last page', async () => {
    const res = await getPage('page=9')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ agencies: [], page: 9, total: 45, totalPages: 3 })
  })

  it('counts only what the filters match', async () => {
    const res = await getPage('q=Agency%204')

    // Agency 40 to 45 ("Agency 04" does not contain "Agency 4")
    expect(res.body).toMatchObject({ total: 6, totalPages: 1 })
  })
})
