import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { readAgency } from '../helpers/agencies.js'

const app = createApp()
let team

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
})
afterAll(closeTestDb)

const validAgency = {
  name: 'Pixel Forge',
  website: 'https://www.PixelForge.io/',
  country: 'Pakistan',
  contactName: 'Zara Iqbal',
  contactEmail: 'Zara@PixelForge.io',
}

describe('POST /api/agencies', () => {
  it('creates an agency owned by the associate, in the found stage', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.post('/api/agencies').send(validAgency)

    expect(res.status).toBe(201)
    expect(res.body.agency).toMatchObject({
      name: 'Pixel Forge',
      website: 'https://www.PixelForge.io/',
      country: 'PK',
      contactName: 'Zara Iqbal',
      contactEmail: 'zara@pixelforge.io',
      stage: 'found',
      owner: { id: team.ali.id, name: 'Ali Raza' },
      createdBy: team.ali.id,
    })
    expect(res.body.agency).not.toHaveProperty('websiteKey')
  })

  it('stores the website key and a "created" activity entry', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.post('/api/agencies').send(validAgency)
    const stored = await readAgency(res.body.agency.id)

    expect(stored.websiteKey).toBe('pixelforge.io')
    expect(stored.activity).toHaveLength(1)
    expect(stored.activity[0]).toMatchObject({ type: 'created', toStage: 'found' })
    expect(String(stored.activity[0].by)).toBe(team.ali.id)
  })

  it('needs only name and website; optional fields default to null', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.post('/api/agencies').send({ name: 'Bare', website: 'bare.io', contactName: '' })

    expect(res.status).toBe(201)
    expect(res.body.agency).toMatchObject({ country: null, contactName: null, contactEmail: null })
  })

  it('accepts country codes, names and common short forms', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const inputs = { 'one.io': 'gb', 'two.io': 'United Kingdom', 'three.io': 'UK', 'four.io': 'usa' }
    const expected = ['GB', 'GB', 'GB', 'US']

    const results = []
    for (const [website, country] of Object.entries(inputs)) {
      const res = await ali.post('/api/agencies').send({ name: website, website, country })
      results.push(res.body.agency.country)
    }
    expect(results).toEqual(expected)
  })

  it('ignores fields an associate may not set: owner, stage, createdBy', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.post('/api/agencies').send({
      ...validAgency,
      owner: team.sara.id,
      stage: 'client',
      createdBy: team.sara.id,
    })

    expect(res.status).toBe(201)
    expect(res.body.agency.owner.id).toBe(team.ali.id)
    expect(res.body.agency.stage).toBe('found')
    expect(res.body.agency.createdBy).toBe(team.ali.id)
  })

  it('lists every invalid field at once', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await ali.post('/api/agencies').send({
      website: 'not a website',
      country: 'Narnia',
      contactEmail: 'zara@',
    })

    expect(res.status).toBe(400)
    expect(res.body.details).toEqual([
      { field: 'name', message: 'Name is required' },
      { field: 'website', message: 'Enter a valid website, e.g. acme.com' },
      { field: 'country', message: 'Unknown country' },
      { field: 'contactEmail', message: 'Enter a valid email' },
    ])
  })

  it('needs a logged-in user', async () => {
    const res = await request(app).post('/api/agencies').send(validAgency)
    expect(res.status).toBe(401)
  })
})

describe('a lead creating an agency', () => {
  it('owns it when no owner is picked', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina.post('/api/agencies').send(validAgency)

    expect(res.body.agency.owner.id).toBe(team.hina.id)
  })

  it('can create it on behalf of an associate', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina.post('/api/agencies').send({ ...validAgency, owner: team.sara.id })

    expect(res.status).toBe(201)
    expect(res.body.agency.owner).toEqual({ id: team.sara.id, name: 'Sara Malik' })
    expect(res.body.agency.createdBy).toBe(team.hina.id)
  })

  it('cannot pick a user who does not exist', async () => {
    const hina = await loginAs(app, 'hina@example.com')
    const res = await hina
      .post('/api/agencies')
      .send({ ...validAgency, owner: '000000000000000000000000' })

    expect(res.status).toBe(400)
    expect(res.body.details[0].field).toBe('owner')
  })
})
