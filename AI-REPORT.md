# AI-REPORT

Written by Claude (Anthropic) at Saif's request ("final report") on 20 Dec 2026, from `AI-LOG.md`
and what Claude could check in the repo. Facts and examples only. Where Claude could not see
something, it says so.

## 1. Understanding of the project

Saif framed the problem himself before any code: "the problem is a team losing track of outreach.
The solution is a simple shared tracker with a pipeline, reminders and strict per-person privacy.
Since it's a hiring test, how carefully you handle those details is what's being judged."

**Logins and roles on the server.** Saif chose the session rules (httpOnly cookie, 30 minutes of
inactivity) and the role rules with reasons, e.g. "A lead can change everyone's agencies. 'Sees
everyone's' alone would make the lead role nearly useless." He wrote the role-based duplicate
labels himself (an associate is never told who owns another agency; a lead sees the name). His
choices write-up in the README explains the access rule correctly: one `ownershipScope` helper,
`findAgencyInScope` returning the same 404 for "not yours", "missing" and "malformed", the role
read from the database on each request, and an associate's `owner` value ignored.

**Pipeline stages and follow-ups.** When reviewing Claude's technical proposals, Saif amended the
stage-move approach (T-03) to say what happens on a stale move: return 409 "Stage changed, please
reload" and write nothing. Claude's draft had only said the update is "matched on the current
stage". His write-up describes the atomic `$set` + `$push` and why the stage and its history can't
disagree. He decided follow-ups carry a time, may be in the past ("useful for logging a missed
follow-up"), and that only active stages count as overdue.

**Search and the overdue view.** Saif chose "contains, any case" search, a country list with an
alias map for UK/USA/UAE, 20 per page, and the overdue scope. In the README he notes the overdue
view differs from the brief and lists that as an improvement.

**Tests and the access rule.** Saif asked whether Postman testing could replace automated tests;
Claude quoted the brief (tests required) and Saif delegated the stack ("the easiest way possible").
He added his own safety amendment: tests refuse to run unless the database name ends in `_test`.
The repo has 160 API tests from before 19 Dec for login, sessions, roles and the access rule
(another associate's agency is a 404 on read, edit, activity and list). Tests for stage changes
(TC-07, which the brief asks for), notes, follow-ups and the overdue view were missing: Saif had
deferred tests to the end ("we do this at the end as i test it out myself"). After Claude pointed
out the gap at hand-in, Saif asked for them ("ok then add the automated tests too please") and
Claude wrote 29 more (TC-02, 05, 07, 08, 09, 11, 13 among them), for 189 in total.

**Weaker moments.** Saif first proposed finding duplicates by name or email before website; Claude
pointed out the brief defines duplicates by website, and he switched. A `DELETE` route existed in
the code against his own SRS decision D-05 ("nothing can be deleted"); when Claude raised it he
chose to keep it ("no dont delete it") without updating the SRS.

## 2. How I work

Saif planned before building: a planning pass, then an SRS with a decision register, five rounds
of questions, written answers with reasons for all open questions, and a review of Claude's 12
technical proposals with 5 amendments of his own. He set code rules (files under 120-150 lines,
one folder per feature, simple code) and made every commit himself.

Real requests, in his words:
- "dont make a way yourself. if anything is written straightforward like its defined how to do
  specify that, if its open ended upto us ... ask me firstly"
- "lets begfin with A. Stage change, implement everything and make sure the code rules are being
  followed"
- "now write the code for remaing phases and lemme know how do i test each"

Over the project the requests moved from specific and phased (planning, SRS, Phase A alone) to
asking Claude to build large parts in one go: Phases B to E together, and the whole React client
("lets code it completly and connect it with backend completly"). On design he was hands-on: he
wrote about 30 banned patterns, rejected the first four directions ("all seems so basic"), brought
a reference style from another site, and chose the logo himself.

## 3. Debugging

Bugs recorded in this log:

| Bug | Found by | Fixed by |
|---|---|---|
| Phone stage tabs would not scroll sideways on desktop (Claude had hidden the scrollbar) | Saif, by using the prototype: "the found contacted bubble on phone must also scroll from left to right? currently it doesnt" | Claude |
| Layout problems in the prototype (a hand note over a headline, the lead's board scrolling sideways, long websites spilling out, a header scrollbar, a cut-off name on tablet) | Claude, from its own renders | Claude |
| Claude's own test script hung (it waited on the running API) | Claude | Claude |
| Claude's `git fetch` left a lock file in the repo | Claude | Claude (moved it aside) |

Saif tested Phase A in Postman ("all the tests are done") and reported no bugs. No backend bug was
reported by Saif in this log, so his way of tracking down errors in code is not shown here.

## 4. Checking

**Verified by Saif:** reviewed and amended Claude's technical approaches; tested Phase A step by
step in Postman; used the prototype and found the scrolling bug; recorded the walkthrough video
against the running app; pushed to GitHub. He asked Claude to verify the push, and Claude confirmed
a fresh clone passes all 160 tests and the client builds.

**Used as given:** Claude's choices in Phases B to D (note length, 409 on concurrent note edits,
follow-up must include a time zone, follow-up changes not logged, overdue paged 20 per page) were
reported to Saif and not discussed further. The defaults in DESIGN.md section 10 were accepted
without being answered one by one. The React client (69 files) was approved after the prototype
with no changes requested. The seed login emails (`@gmail.com`, while the SRS asks for invented
example-style data) were raised twice and never answered.

**What Claude got wrong:**
- The first T-03 draft left out what happens on a stale move. Caught by Saif.
- Hidden scrollbar on the phone stage tabs. Caught by Saif.
- The bugs in Claude's own check scripts and the git lock file. Caught by Claude.
- Claude tested the React client only against a throwaway fake API, because MongoDB could not run in
  its workspace at that time; it said so. Testing against the real server was left to Saif.

Nothing in the log shows Claude stating a library API or fact that turned out to be made up.

## 5. AI vs me

| Part | Share | How sure |
|---|---|---|
| Requirements and decisions (SRS) | Decisions mostly Saif (D-01 to D-37); Claude wrote the document, proposed the 12 technical approaches and the data model, Saif amended 5 | High |
| API and data model | Modules 1 to 5 (auth, users, agencies, search, import) were already in the repo when this log's code review began on 19 Dec; this log does not show who wrote them. Stage change, notes, follow-up, overdue and seed data: Claude, about 100% (the committed files match Claude's last version exactly) | High for the later part, unknown for modules 1 to 5 |
| Login and access rules | Rules decided by Saif; code was already in the repo before this log's review, authorship unknown | Unknown for the code |
| Pipeline and follow-ups | Rules by Saif (any-stage moves, 409 on stale moves, past follow-ups, overdue scope); code by Claude | High |
| React UI | Design direction, bans, reference style and logo choice by Saif; theme CSS adapted by Claude from Saif's reference; the 69-file React client by Claude in one pass | High |
| Tests | The 160 earlier tests were already in the repo before the review, authorship unknown. The 29 tests for stage changes, notes, follow-ups and overdue (4 files): Claude, about 100% | Unknown for the 160, high for the 29 |
| README | Choices write-up by Saif; the rest by Claude | High |

## 6. What I couldn't see

- The sessions that built modules 1 to 5 and the 160 tests before 19 Dec (by hand, with another tool, or in other chats).
- Saif's Postman runs beyond what he reported, and how he tested Phases B to E and the React client against the real server.
- The walkthrough video.
- clockwrk's original brief email (Claude worked from the SRS built from it).
- Any reading of docs, notes or learning Saif did outside these chats.
