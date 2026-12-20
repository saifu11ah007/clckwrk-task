// SRS FR-5.1 and FR-5.2: adding notes, and editing them with the earlier text kept.
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { createApp } from '../../src/app.js'
import { Agency } from '../../src/modules/agencies/index.js'
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js'
import { createTeam, loginAs } from '../helpers/users.js'
import { insertAgency } from '../helpers/agencies.js'

const app = createApp()
let team, agency

beforeAll(connectTestDb)
beforeEach(async () => {
  await clearTestDb()
  team = await createTeam()
  agency = await insertAgency(team.ali)
})
afterAll(closeTestDb)

function addNote(agent, text, agencyId = agency.id) {
  return agent.post(`/api/agencies/${agencyId}/notes`).send({ text })
}

function editNote(agent, noteId, text) {
  return agent.patch(`/api/agencies/${agency.id}/notes/${noteId}`).send({ text })
}

async function storedNotes() {
  return (await Agency.findById(agency.id).select('+notes').lean()).notes
}

describe('POST /api/agencies/:id/notes', () => {
  it('adds a trimmed note with its author and time', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await addNote(ali, '  Sent intro email  ')

    expect(res.status).toBe(201)
    expect(res.body.note).toMatchObject({
      text: 'Sent intro email',
      author: { id: team.ali.id, name: 'Ali Raza' },
      edited: false,
      versions: [],
    })
    expect(res.body.note.createdAt).toBeTruthy()
  })

  it('rejects empty text', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const res = await addNote(ali, '   ')

    expect(res.status).toBe(400)
    expect(await storedNotes()).toHaveLength(0)
  })

  it('gives another associate 404, and lets a lead add one', async () => {
    const sara = await loginAs(app, 'sara@example.com')
    expect((await addNote(sara, 'Not mine')).status).toBe(404)

    const hina = await loginAs(app, 'hina@example.com')
    expect((await addNote(hina, 'Lead note')).status).toBe(201)
    expect(await storedNotes()).toHaveLength(1)
  })
})

describe('PATCH /api/agencies/:id/notes/:noteId', () => {
  it('lets the author edit and keeps the earlier text', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const note = (await addNote(ali, 'Call on Tuesday')).body.note
    const res = await editNote(ali, note.id, 'Call on Wednesday')

    expect(res.status).toBe(200)
    expect(res.body.note).toMatchObject({
      text: 'Call on Wednesday',
      edited: true,
      versions: [{ text: 'Call on Tuesday', editedBy: { id: team.ali.id, name: 'Ali Raza' } }],
    })
  })

  it('saves no version when the text is the same', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const note = (await addNote(ali, 'Same')).body.note
    await editNote(ali, note.id, 'Same')

    const [stored] = await storedNotes()
    expect(stored.versions).toHaveLength(0)
    expect(stored.editedAt).toBeNull()
  })

  it('refuses anyone but the author with 403, even a lead', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const note = (await addNote(ali, 'Ali wrote this')).body.note

    const hina = await loginAs(app, 'hina@example.com')
    const res = await editNote(hina, note.id, 'Changed')

    expect(res.status).toBe(403)
    expect((await storedNotes())[0].text).toBe('Ali wrote this')
  })

  it('gives 404 for an unknown or malformed note id, and for another associate', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    const note = (await addNote(ali, 'Hello')).body.note

    expect((await editNote(ali, 'not-an-id', 'x')).status).toBe(404)
    expect((await editNote(ali, agency.id, 'x')).status).toBe(404)

    const sara = await loginAs(app, 'sara@example.com')
    expect((await editNote(sara, note.id, 'x')).status).toBe(404)
  })
})

describe('where notes appear', () => {
  it('shows notes in the single-agency view but not in the list', async () => {
    const ali = await loginAs(app, 'ali@example.com')
    await addNote(ali, 'Visible in details')

    const one = await ali.get(`/api/agencies/${agency.id}`)
    expect(one.body.agency.notes).toHaveLength(1)

    const list = await ali.get('/api/agencies')
    expect(list.body.agencies[0]).not.toHaveProperty('notes')
  })
})
