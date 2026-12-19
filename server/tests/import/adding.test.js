import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { csvFrom, uploadCsv } from '../helpers/csv.js'

const app = createApp()
let team

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
})
afterAll(closeTestDb)

describe('POST /api/agencies/import: adding rows', () => {
  it('adds every valid row and reports the counts', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(
      ali,
      csvFrom(
        'Pixel Forge,pixelforge.io,Pakistan,Zara Iqbal,zara@pixelforge.io',
        'Northwind,northwind.io,UK,,',
      ),
    )

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ total: 2, added: 2, skipped: 0, skippedRows: [] })
  })

  it('saves rows like a manual add: owner, stage, cleaned fields, history', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await uploadCsv(ali, csvFrom('Pixel Forge,https://www.PixelForge.io/,uk,Zara,Zara@PixelForge.io'))

    const stored = await Agency.findOne({ name: 'Pixel Forge' }).select('+activity').lean()
    expect(stored).toMatchObject({
      websiteKey: 'pixelforge.io',
      country: 'GB',
      contactEmail: 'zara@pixelforge.io',
      stage: 'found',
    })
    expect(String(stored.owner)).toBe(team.ali.id)
    expect(stored.activity).toHaveLength(1)
    expect(stored.activity[0]).toMatchObject({ type: 'created', toStage: 'found' })
  })

  it('stores empty optional cells as null', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await uploadCsv(ali, csvFrom('Bare,bare.io,,,'))

    const stored = await Agency.findOne({ name: 'Bare' }).lean()
    expect(stored).toMatchObject({ country: null, contactName: null, contactEmail: null })
  })

  it('accepts header variants in any order and ignores unknown columns', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const content = ['email,Notes,WEBSITE,agency_name', 'zara@acme.io,ignore me,acme.io,Acme'].join('\n')
    const res = await uploadCsv(ali, content)

    expect(res.body.added).toBe(1)
    const stored = await Agency.findOne({ websiteKey: 'acme.io' }).lean()
    expect(stored).toMatchObject({ name: 'Acme', contactEmail: 'zara@acme.io' })
  })

  it('handles Excel files: hidden BOM marker, Windows line endings, quoted commas', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const content = '\uFEFFName,Website\r\n"Kite, Code and Co",kitecode.io\r\n'
    const res = await uploadCsv(ali, content)

    expect(res.body.added).toBe(1)
    expect(await Agency.findOne({ name: 'Kite, Code and Co' })).not.toBeNull()
  })

  it('skips blank lines without counting them as rows', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await uploadCsv(ali, csvFrom('One,one.io', '', 'Two,two.io', ''))

    expect(res.body).toMatchObject({ total: 2, added: 2 })
  })
})
