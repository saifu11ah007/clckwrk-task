// If someone adds a website between our duplicate check and the save, the database's
// unique index refuses that one row; the rest of the file must still be saved.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { insertRows } from '../../src/modules/agencies/import/insertRows.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'

let team

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
})
afterAll(closeTestDb)

function row(rowNumber, website) {
  return { rowNumber, fields: { name: website, website }, websiteKey: website }
}

describe('insertRows when a website appears at the last moment', () => {
  it('saves the other rows and reports the clash as skipped', async () => {
    await insertAgency(team.sara, { website: 'late.io' }) // arrived after the checks ran

    const result = await insertRows(
      [row(2, 'first.io'), row(3, 'late.io'), row(4, 'last.io')],
      team.ali.id,
      team.ali,
    )

    expect(result).toEqual({ added: 2, skipped: [{ row: 3, reason: 'Already in the tracker' }] })
    expect(await Agency.countDocuments({ owner: team.ali.id })).toBe(2)
  })
})
