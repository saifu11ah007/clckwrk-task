import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'
import { csvFrom, uploadCsv } from '../helpers/csv.js'

const app = createApp()
let team

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
})
afterAll(closeTestDb)

describe('POST /api/agencies/import: skipping rows', () => {
  it('skips invalid rows with their spreadsheet row number and reason', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(
      ali,
      csvFrom(
        'Good,good.io,,,', // row 2
        ',noname.io,,,', // row 3
        'No Site,,,,', // row 4
        'Bad Site,not a site,,,', // row 5
        'Bad Country,country.io,Narnia,,', // row 6
        'Bad Email,email.io,,,zara@', // row 7
      ),
    )

    expect(res.body).toMatchObject({ total: 6, added: 1, skipped: 5 })
    expect(res.body.skippedRows).toEqual([
      { row: 3, reason: 'Name is required' },
      { row: 4, reason: 'Website is required' },
      { row: 5, reason: 'Enter a valid website, e.g. acme.com' },
      { row: 6, reason: 'Unknown country' },
      { row: 7, reason: 'Enter a valid email' },
    ])
  })

  it('lists every problem in a row', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(ali, csvFrom(',site.io,Narnia,,zara@'))

    expect(res.body.skippedRows[0].reason).toBe('Name is required; Unknown country; Enter a valid email')
  })

  it('keeps the first of two rows with the same website', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(ali, csvFrom('First,acme.io,,,', 'Second,https://www.ACME.io/,,,'))

    expect(res.body).toMatchObject({ added: 1, skipped: 1 })
    expect(res.body.skippedRows).toEqual([
      { row: 3, reason: 'Repeated in this file (same website as row 2)' },
    ])
    expect((await Agency.findOne({ websiteKey: 'acme.io' })).name).toBe('First')
  })

  it('skips websites already in the tracker, labelled for an associate', async () => {
    await insertAgency(team.ali, { website: 'mine.io' })
    await insertAgency(team.sara, { website: 'saras.io' })
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(ali, csvFrom('A,mine.io,,,', 'B,saras.io,,,', 'C,new.io,,,'))

    expect(res.body).toMatchObject({ added: 1, skipped: 2 })
    expect(res.body.skippedRows).toEqual([
      { row: 2, reason: 'Already in your agencies' },
      { row: 3, reason: 'Already owned by someone else' },
    ])
  })

  it('names the owner of an existing website for a lead', async () => {
    await insertAgency(team.sara, { website: 'saras.io' })
    const hina = await loginAs(app, 'hina@example.com')
    const res = await uploadCsv(hina, csvFrom('B,saras.io,,,'))

    expect(res.body.skippedRows).toEqual([{ row: 2, reason: 'Already owned by Sara Malik' }])
  })

  it('adds nothing when the same file is imported twice', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const content = csvFrom('One,one.io,,,', 'Two,two.io,,,')

    await uploadCsv(ali, content)
    const second = await uploadCsv(ali, content)

    expect(second.body).toMatchObject({ total: 2, added: 0, skipped: 2 })
    expect(await Agency.countDocuments()).toBe(2)
  })
})
