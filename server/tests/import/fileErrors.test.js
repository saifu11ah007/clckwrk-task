// Problems with the file as a whole stop the import before anything is saved.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { CSV_HEADER, csvFrom, uploadCsv } from '../helpers/csv.js'

const app = createApp()
let ali

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  await createTeam()
  ali = await loginAs(app, 'ali@example.com')
})
afterAll(closeTestDb)

async function expectRefused(response, message) {
  const res = await response
  expect(res.status).toBe(400)
  expect(res.body.error).toBe(message)
  expect(await Agency.countDocuments()).toBe(0)
}

describe('POST /api/agencies/import: file problems', () => {
  it('needs a file', async () => {
    await expectRefused(ali.post('/api/agencies/import'), 'Attach a CSV file in the "file" field')
  })

  it('needs the file in the "file" field', async () => {
    const res = ali.post('/api/agencies/import').attach('upload', Buffer.from(csvFrom('A,a.io')), 'a.csv')
    await expectRefused(res, 'Attach a CSV file in the "file" field')
  })

  it('needs a .csv file', async () => {
    await expectRefused(
      uploadCsv(ali, csvFrom('A,a.io'), { filename: 'agencies.xlsx' }),
      'The file must be a .csv file',
    )
  })

  it('refuses a file over 1 MB', async () => {
    const big = `Name,Website\nAcme,acme.io,${'x'.repeat(1024 * 1024)}`
    await expectRefused(uploadCsv(ali, big), 'The file is larger than 1 MB')
  })

  it('needs the name and website columns', async () => {
    await expectRefused(uploadCsv(ali, 'Name,Country\nAcme,UK'), 'Missing column: website')
    await expectRefused(uploadCsv(ali, 'Country\nUK'), 'Missing column: name, website')
  })

  it('needs at least one row', async () => {
    await expectRefused(uploadCsv(ali, CSV_HEADER), 'The file has no rows to import')
    await expectRefused(uploadCsv(ali, `${CSV_HEADER}\n\n\n`), 'The file has no rows to import')
  })

  it('refuses more than 1000 rows', async () => {
    const rows = Array.from({ length: 1001 }, (_, i) => `A${i},s${i}.io`)
    await expectRefused(uploadCsv(ali, ['Name,Website', ...rows].join('\n')), 'The file has more than 1000 rows')
  })

  it('reports a broken CSV instead of crashing', async () => {
    const res = await uploadCsv(ali, 'Name,Website\n"Unclosed quote,acme.io\n')

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/^Could not read the CSV/)
  })

  it('needs a logged-in user', async () => {
    const res = await uploadCsv(request(app), csvFrom('A,a.io'))
    expect(res.status).toBe(401)
  })
})
