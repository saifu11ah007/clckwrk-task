# Outreach Tracker

A shared tracker for clockwrk's Growth Associates: agencies, a six-stage pipeline with a full
activity history, notes, follow-up reminders with an overdue view, CSV import, and strict
per-person privacy (an associate only ever sees their own agencies; a lead sees everyone's).

Built as a trial task for clockwrk with React, Node.js/Express and MongoDB.

## What you need

- **Node.js 22** (or 20.19 and later)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`

## Run it

```bash
# 1. Install everything (root, server and client)
npm run setup

# 2. Create the server settings file
cp server/.env.example server/.env        # Windows: copy server\.env.example server\.env
#    then set JWT_SECRET in server/.env to any long random string

# 3. Fill the database with demo users and agencies (wipes the "outreach" database first)
npm run seed

# 4. Start the API and the web app together
npm run dev
```

Open **http://localhost:5173**. The API runs on http://localhost:4000; the Vite dev server forwards
`/api` to it, so the login cookie works on one origin and no CORS setup is needed.

## Seed logins

All three share the password **`Password123!`**

| Role | Email | Sees |
|---|---|---|
| Associate | `saif@gmail.com` | Only Saif's 7 agencies |
| Associate | `sara@gmail.com` | Only Sara's 6 agencies |
| Lead | `hina@gmail.com` | All 15 agencies, and can reassign them |

The seed covers every stage, overdue and future follow-ups, notes (one with edit history), an agency
a lead created for an associate, and one reassignment. All people and agencies are made up.

**CSV import:** try `server/sample-data/agencies-sample.csv`. Imported as Saif right after seeding,
7 rows are added and 7 are skipped, each with its row number and reason (already yours, owned by
someone else, repeated in the file, unknown country, bad email, missing name, missing website).

## Run the tests

```bash
npm test
```

Runs the server's automated API tests (Vitest + Supertest) against a separate local database,
`outreach_test`. The tests refuse to run on any database whose name doesn't end in `_test`, so a
wrong `.env` can never wipe real data. They cover login and sessions, roles, the access rule
(another associate's agency is a 404 on every route), adding, editing, deleting and reassigning
agencies, duplicate websites, CSV import, search, filters and paging, stage moves (including the
409 when two people move the same agency), notes and their edit history, follow-ups and the
overdue view.

## Choices write-up

**How associates are kept apart.** Every agency stores an `owner`. On the server, every agency query is built through one helper, `ownershipScope(user)`, which adds `{ owner: user.id }` for an associate and nothing for a lead. Single-agency routes all load through `findAgencyInScope`, so another associate's agency, a missing one and a malformed ID all return the same 404 "Not found". The role is read from the database on each request, not trusted from the token, and an associate's `owner` value in a request is ignored.

**How stages and history are stored.** The current stage is a field on the agency (one of six fixed values). History is an `activity` array embedded in the same document, with an entry for creation, each field edit (which fields changed, from and to), each owner change and each stage move (who, from, to, when). A stage move is one atomic update that sets the stage and appends its entry together, and it only matches if the stage is still the one the user saw. Otherwise it returns 409, so the stage and its history can never disagree.

**What I'd improve.** Move activity into its own collection, so very long histories don't grow the agency document. Make the overdue view list every past follow-up as the brief says, with closed agencies shown separately, instead of active stages only. Add rate limiting on login. Add browser-level tests for the board's drag and swipe.

## Features

- **Login** with an httpOnly session cookie; the session ends after 30 minutes without activity.
- **Pipeline board** (home): found, contacted, replied, call, client, lost. Drag a card on desktop;
  on a phone, swipe right for the next stage and left for the previous one, with undo.
- **Agency details:** edit fields, move stage, set or clear a follow-up date and time, notes
  (only the author can edit; earlier text is kept), and the full activity timeline.
- **Agencies list** with name search, stage, country and (for leads) owner filters, 20 per page.
- **Overdue view:** agencies still being worked on whose follow-up time has passed, oldest first.
- **CSV import** checked on the server; bad and duplicate rows are skipped with a reason.
- **Duplicate websites** are refused across the whole team. `https://www.Acme.io/` and `acme.io`
  count as the same site; a unique database index blocks duplicates even under simultaneous imports.
- No LinkedIn automation and no scraping: the app never fetches agency websites.

## API

All routes are under `/api` and need a logged-in user except login.

| Method | Path | Who | Does |
|---|---|---|---|
| POST | `/auth/login` | anyone | Logs in, sets the session cookie |
| POST | `/auth/logout` | anyone | Clears the cookie |
| GET | `/auth/me` | logged in | The current user |
| GET | `/users` | lead | Users for the owner picker and filter |
| GET | `/countries` | logged in | Country list for dropdowns |
| GET | `/agencies` | logged in | List: `q`, `stage`, `country`, `owner` (lead), `page` |
| GET | `/agencies/overdue` | logged in | Overdue agencies, oldest first |
| POST | `/agencies` | logged in | Add one (a lead may pick the owner) |
| POST | `/agencies/import` | logged in | CSV upload in the `file` field (+ `owner` for a lead) |
| GET | `/agencies/:id` | owner or lead | One agency with its notes |
| PATCH | `/agencies/:id` | owner or lead | Edit fields |
| DELETE | `/agencies/:id` | owner or lead | Delete |
| PATCH | `/agencies/:id/owner` | lead | Reassign (logged in the timeline) |
| PATCH | `/agencies/:id/stage` | owner or lead | `{ from, to }`; 409 if it moved meanwhile |
| GET | `/agencies/:id/activity` | owner or lead | Timeline, newest first, 10 per page |
| POST | `/agencies/:id/notes` | owner or lead | Add a note |
| PATCH | `/agencies/:id/notes/:noteId` | note author | Edit a note, keeping earlier text |
| PATCH | `/agencies/:id/follow-up` | owner or lead | `{ followUpAt }` date-time, or `null` to clear |

## Project layout

```
client/            React + Vite web app
  src/features/    one folder per screen: auth, shell, board, details, add, list, overdue, import
  src/styles/      tracker-theme, tracker-components, tracker-motion (see DESIGN.md)
server/            Express API
  src/modules/     one folder per feature: auth, users, agencies (stage, notes, followup, search, import)
  src/shared/      errors, validation, paging
  scripts/seed/    demo users and agencies
  sample-data/     sample CSV for the import
  tests/           automated API tests
```

## Documents

| File | What it is |
|---|---|
| `Outreach Tracker SRS v2.pdf` | Requirements and every decision taken where the brief was open |
| `DESIGN.md` | The front-end design system and screens |
| `CONTEXT.md` | Working notes used while building the backend |
| `CLAUDE.md` | clockwrk's AI note |
| `AI-LOG.md` | Log of how AI was used during the build |
