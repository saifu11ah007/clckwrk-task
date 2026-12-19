# Outreach Tracker — Backend Context

The working notes for building the backend. Read this first in any new session.
The full spec is `Outreach Tracker SRS v2.pdf` in this folder (D-xx = Saif's decisions,
T-xx = approved technical approaches, FR/TC = requirements and tests).

Last reviewed: 19 Dec 2026. Backend phases A-E done; all 160 automated tests pass; every route checked live.

---

## 1. How we work

- **Backend only for now**, one phase at a time.
- After each phase: what was built, which files, any decisions, Postman tests step by step
  with the expected result, and a commit message. **Saif makes every commit himself.**
- Explain simply. Show tables when Saif asks what's done and what's left.
- Don't invent behaviour: if the SRS defines it, follow it; if it's open, ask Saif first.
- `AI-LOG.md` (repo root) and the Claude project's `claude/AI-LOG.md` get the same entry after each session.

### Code rules
- Simple, normal code. Nothing clever.
- Modular: **no file over 120-150 lines**; split into small files.
- **One folder per feature**, so reviewing e.g. login means opening one folder.
- Automated tests for new phases are written **at the end**; during the build Saif checks each phase in Postman.

---

## 2. Running it (Windows, from `E:\clckwrk`)

| Step | Command | Notes |
|---|---|---|
| Install everything | `npm run setup` | root + server + client |
| Settings | copy `server/.env.example` to `server/.env` | set a long `JWT_SECRET` |
| Seed data | `npm run seed` | wipes the `outreach` DB, then adds 3 users + 15 agencies |
| Run API + client | `npm run dev` | API on :4000, client on :5173 (proxies `/api`) |
| Tests | `npm test` | uses `outreach_test`; refuses any DB not ending in `_test` |

Needs local MongoDB on `mongodb://127.0.0.1:27017`.

Seed logins (password `Password123!` for all):

| Role | Email |
|---|---|
| associate | saif@gmail.com |
| associate | sara@gmail.com |
| lead | hina@gmail.com |

---

## 3. Folder structure

```
clckwrk/
├─ package.json            root scripts: setup, dev, seed, test
├─ client/                 React + Vite (only a health-check page so far)
└─ server/
   ├─ src/
   │  ├─ index.js          starts DB + server
   │  ├─ app.js            builds the Express app (tests import this, no listen)
   │  ├─ config.js         reads .env, fails fast if MONGO_URI / JWT_SECRET missing
   │  ├─ db.js             connect / disconnect
   │  ├─ shared/           used by every feature
   │  │  ├─ httpError.js   HttpError(status, message, details)
   │  │  ├─ errorHandler.js  turns errors into JSON; 404 for unknown /api routes
   │  │  ├─ validate.js    validateBody / validateQuery with zod
   │  │  ├─ objectId.js    "is this a 24-hex id?" (bad id -> 404, not a crash)
   │  │  └─ pagination.js  parsePage + paginate (for in-memory lists like activity)
   │  └─ modules/
   │     ├─ auth/          login, logout, me, session cookie, requireAuth,
   │     │                 requireRole, ownershipScope (THE access rule), bcrypt
   │     ├─ users/         User model, roles, GET /api/users (lead only)
   │     └─ agencies/
   │        ├─ agency.*.js        model, routes, controller, service, validation, access
   │        ├─ activity.*.js      timeline schema + GET /:id/activity
   │        ├─ owner.service.js   owner choice on create + lead reassign
   │        ├─ duplicates.js      409 labels (D-03) + race-safe save
   │        ├─ fieldChanges.js    which fields really changed on an edit
   │        ├─ websiteKey.js      duplicate key + website check
   │        ├─ countries.*        ISO list, alias map (UK/USA/UAE), GET /api/countries
   │        ├─ stages.js          the 6 stages
   │        ├─ search/            list query validation, filter builder, paged list
        ├─ stage/             stage change: validation, service, controller
        ├─ notes/             note schema, add + edit with versions
        ├─ followup/          follow-up date-time + overdue list
   │        └─ import/            upload (multer), CSV reader, header map, row checks, insert
   ├─ scripts/seed.js + seed/ (users, agencyData = the 15 agencies, buildAgency, agencies)
   ├─ sample-data/agencies-sample.csv
   └─ tests/               auth/ users/ agencies/ import/ search/ helpers/
```

Each module has an `index.js` listing what other modules may import. Import from there,
not from inner files (exception: auth imports `users/user.model.js` directly to avoid a loop).

---

## 4. Coding style (copy this when adding code)

- ES modules (`import`/`export`), named exports, 2-space indent, no semicolons
  (only `scripts/seed/users.js` uses semicolons + double quotes — the odd one out).
- **Request flow:** `routes` -> `validateBody/validateQuery` (zod) -> `controller`
  (reads req, calls service, sends JSON) -> `service` (logic + DB).
- Controllers are tiny; no `try/catch` — Express 5 passes async errors to `errorHandler`.
- Errors: `throw new HttpError(status, message, details?)`. 400 bodies look like
  `{ error: 'Invalid input', details: [{ field, message }] }`.
- **Access rule:** every single-agency route loads through `findAgencyInScope(user, id)`;
  lists use `buildFilter`, which adds `ownershipScope(user)` last. Not yours = 404.
- Writes that also log activity use **one** `findOneAndUpdate` with `$set` + `$push`.
- Response JSON: `id` instead of `_id`; `passwordHash`, `websiteKey`, `activity` never sent.
  `activity` is `select: false` — load it with `.select('+activity')`.
- Every file starts with a short plain-English comment saying why it exists.
- Tests: Vitest + Supertest, `createTeam()` gives Ali, Sara (associates) and Hina (lead),
  `loginAs(app, email)` gives a logged-in agent, `insertAgency(owner, overrides)` seeds data.

---

## 5. API — what exists today

| Method | Path | Who | Status |
|---|---|---|---|
| GET | /api/health | anyone | ✅ |
| POST | /api/auth/login | anyone | ✅ |
| POST | /api/auth/logout | anyone | ✅ (204) |
| GET | /api/auth/me | logged in | ✅ |
| GET | /api/users | lead | ✅ (403 for associate) |
| GET | /api/countries | logged in | ✅ (extra, for dropdowns) |
| GET | /api/agencies | logged in | ✅ q, stage, country, owner (lead), page; 20/page |
| POST | /api/agencies | logged in | ✅ owner accepted from lead only |
| POST | /api/agencies/import | logged in | ✅ form-data `file` (+ `owner` for lead) |
| GET | /api/agencies/:id | owner/lead | ✅ the only response that includes `notes` |
| PATCH | /api/agencies/:id | owner/lead | ✅ logs an `updated` activity entry |
| PATCH | /api/agencies/:id/owner | lead | ✅ |
| GET | /api/agencies/:id/activity | owner/lead | ✅ newest first, 10/page |
| DELETE | /api/agencies/:id | owner/lead | ✅ kept on purpose (Saif, 19 Dec; overrides D-05) |
| PATCH | /api/agencies/:id/stage | owner/lead | ✅ Phase A: body `{ from, to }`; 409 if moved meanwhile |
| GET | /api/agencies/overdue | logged in | ✅ Phase C: active stages, past follow-up, oldest first, 20/page |
| POST | /api/agencies/:id/notes | owner/lead | ✅ Phase B: body `{ text }` |
| PATCH | /api/agencies/:id/notes/:noteId | author | ✅ Phase B: old text kept in `versions`; 403 if not author |
| PATCH | /api/agencies/:id/follow-up | owner/lead | ✅ Phase C: `{ followUpAt: ISO date-time with zone }` or `null` |

---

## 6. Data model as built

**users:** name, email (unique, lower case), passwordHash (hidden), role, timestamps.

**agencies:** name, website, websiteKey (unique), country (ISO code or null),
contactName, contactEmail, owner, createdBy, stage (default `found`), followUpAt (Date or null),
activity[] (hidden), notes[] (hidden), timestamps.
Indexes: unique `websiteKey`, `{ owner: 1, stage: 1 }`, `{ followUpAt: 1, stage: 1 }`, `{ owner: 1, country: 1 }`.

**activity entry:** type (`created` | `updated` | `stage` | `owner`), by, fromStage, toStage,
fromOwner, toOwner, changes[{ field, from, to }] (for `updated`), at.

**note:** text, author, createdAt, editedAt (null until edited), versions[{ text, editedBy, editedAt }].
In JSON each note also has `id` and `edited: true/false`.

---

## 7. Decisions taken after the SRS (19 Dec 2026, by Saif)

| # | Topic | Decision |
|---|---|---|
| 1 | Delete | **Keep** `DELETE /api/agencies/:id` (owner or lead, removes for good). Overrides D-05 / FR-2.9 |
| 2 | CSV skip labels | **Keep** the friendly messages ("Enter a valid email", "Unknown country", "Name is required", "Repeated in this file (same website as row N)") instead of D-03's "Invalid: <field>" |
| 3 | SRS test cases (TC-01 to TC-15) | Done **at the end**; Saif tests each phase himself with Postman |
| 4 | Commits / GitHub | Saif handles all of it |

Also in the code beyond the SRS (no conflict): an `updated` activity entry for field edits,
`GET /api/countries`, CSV header aliases (url, site, email…), 1000-row CSV limit,
`total` in the import response, 409 "Owner changed, please reload".

Choices made while building phases B-C (SRS was silent; tell Claude to change any):
- Note text: 1-2000 characters. A lead may add notes anywhere but edit only their own (403 otherwise).
- A note edit only saves if the note still has the text the author started from; else 409 "Note changed, please reload".
- Follow-up must include a time zone (`...Z` or `...+05:00`); a date alone is refused. Changing it is not logged in the activity timeline.
- Overdue list: 20 per page, same response shape as `GET /api/agencies`.

Still open: seed logins use `@gmail.com`; FR-7.2 asks for invented, example.com-style data (seed agencies already use `.example`).

---

## 8. Progress by SRS module

| # | Module | Status | Left to do |
|---|---|---|---|
| 0 | Open questions | ✅ Done | — |
| 1 | Repo setup | ✅ Done | — (CLAUDE.md, AI-LOG.md added 19 Dec) |
| 2 | Server foundation | ✅ Done | — |
| 3 | Login & access | ✅ Done | — |
| 4 | Agencies | ✅ Done | — |
| 5 | CSV import | ✅ Done | — |
| 6 | Pipeline | ✅ Done | — (stage change built 19 Dec) |
| 7 | Notes & follow-ups | ✅ Done | — (19 Dec) |
| 8 | Seed data | ✅ Done | — (15 agencies, 19 Dec) |
| 9-11 | Front end, hand-in | ❌ Not started | After the backend |

---

## 9. Backend phases left, in order

**Phase A — Stage change (module 6)** ✅ done 19 Dec
- `PATCH /api/agencies/:id/stage`, body `{ from, to }`, both must be one of the 6 stages
- `to` equal to the current stage: 200, nothing saved, no activity (FR-4.5), even if `from` is out of date
- Scope checked first with `findAgencyInScope` (404); then one `findOneAndUpdate` matched on `{ _id, stage: from }` doing `$set stage` + `$push` a `stage` activity entry (T-03)
- No match because the stage moved: **409 "Stage changed, please reload"**, nothing written (FR-4.7)
- Another associate's agency / bad id: 404 as usual

**Phase B — Notes (module 7)** ✅ done 19 Dec
- Model: `notes[]` = `{ _id, text, author, createdAt, editedAt, versions[{ text, editedBy, editedAt }] }`
- `POST /api/agencies/:id/notes` (owner or lead) and `PATCH /api/agencies/:id/notes/:noteId` (author only; old text pushed to `versions`, `editedAt` set)

**Phase C — Follow-up + overdue (module 7)** ✅ done 19 Dec
- Model: `followUpAt` (Date or null); indexes `{ followUpAt: 1, stage: 1 }`, `{ owner: 1, country: 1 }`
- `PATCH /api/agencies/:id/follow-up`, body `{ followUpAt }` (past allowed, `null` clears)
- `GET /api/agencies/overdue`: scoped, stage in found/contacted/replied/call, `followUpAt < now`, oldest first. Route goes **before** `/:id`

**Phase D — Seed data (module 8)** ✅ done 19 Dec
- About 15 invented agencies across both associates and the lead: every stage, some overdue, notes, stage/owner activity

**Phase E — Repo files (module 1 leftovers)** ✅ done 19 Dec
- `CLAUDE.md` (the clockwrk AI note) and `AI-LOG.md` in the repo root

**At the end:** the SRS test cases (TC-07, 08, 09, 11, 13 still to write), README (module 11), then the frontend.
