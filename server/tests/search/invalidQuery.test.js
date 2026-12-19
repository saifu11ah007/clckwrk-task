import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'

const app = createApp()

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  await createTeam()
})
afterAll(closeTestDb)

async function expectInvalid(queryString, field, message) {
  const hina = await loginAs(app, 'hina@example.com')
  const res = await hina.get(`/api/agencies?${queryString}`)

  expect(res.status).toBe(400)
  expect(res.body.details).toEqual([{ field, message }])
}

describe('GET /api/agencies with a bad query', () => {
  it('rejects an unknown stage', async () => {
    await expectInvalid(
      'stage=won',
      'stage',
      'Stage must be one of: found, contacted, replied, call, client, lost',
    )
  })

  it('rejects an unknown country', async () => {
    await expectInvalid('country=Narnia', 'country', 'Unknown country')
  })

  it('rejects an owner that is not a user id', async () => {
    await expectInvalid('owner=sara', 'owner', 'Owner must be a user id')
  })

  it.each(['0', '-1', '1.5', 'abc'])('rejects page=%s', async (page) => {
    await expectInvalid(`page=${page}`, 'page', 'Page must be a whole number from 1')
  })

  it('rejects a search over 100 characters', async () => {
    await expectInvalid(`q=${'a'.repeat(101)}`, 'q', 'Use at most 100 characters')
  })

  it('needs a logged-in user', async () => {
    const res = await request(app).get('/api/agencies?q=pixel')
    expect(res.status).toBe(401)
  })
})
