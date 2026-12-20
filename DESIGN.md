# DESIGN.md: Outreach Tracker front end

The design rules for the React client. Build every screen from this file and the three CSS files in
`client/src/styles/`. If something here and the prototype disagree, this file wins; tell Claude and fix one of them.

- Approved: colour theme and style (19 Dec 2026, "perfect color theme and everything approved").
- Live prototype (every screen clickable): the "Prototype" page of the design canvas
  https://claude.ai/artifact/VJ1SJ5MKDM92DFWTqonWsX
- Answers OQ-13 in the SRS (front-end details), once Saif approves the prototype.

## 1. The look in one line

Ink and lime: warm off-white paper, black ink borders, hard offset shadows with no blur, lime for
action and good news, black for anything overdue, and a hand-written note here and there.
Funky in the details, strict in the layout.

## 2. Rules

| Do | Don't |
|---|---|
| Off-white page `#f7f5ee`, never pure white | Gradients, glass, glows, orbs, dot grids, neon |
| Black, white and lime only; red only for errors | Rainbow or pastel colours, black with purple |
| Hard offset shadows (2 to 6 px, no blur) | Soft or blurred drop shadows |
| Hover changes colour only, instantly | Hover lifts, slides or wiggles |
| Motion when something arrives, is pressed, loads or is celebrated | Animated arrows, sparkle icons, looping decoration |
| Inline SVG strokes for the few icons we need | Icon packs (no Lucide), emoji |
| Real product screens and real seed data | Fake testimonials, pricing tiers, bento grids, terminal windows |
| Plain sentences, sentence case | Em dashes, check-mark bullets, coloured left stripes |
| Fonts below | Inter, Geist, Space Grotesk |

Everything animated stops when the device asks for reduced motion (`prefers-reduced-motion`).

## 3. Files

| File | What it holds | Load order |
|---|---|---|
| `tracker-theme.css` | Tokens (colour, type, space, radius, border, shadow, motion), dark theme, base styles | 1 |
| `tracker-components.css` | Every component class, prefixed `ot-` | 2 |
| `tracker-motion.css` | Keyframes, loaders, toast timer, confetti, dropzone, swipe | 3 |

```js
// client/src/main.jsx
import './styles/tracker-theme.css'
import './styles/tracker-components.css'
import './styles/tracker-motion.css'
```

Switches on `<html>`: `data-theme="dark"` for dark, `data-shadows="off"` to drop every offset shadow.

## 4. Tokens

### Colour

| Token | Light | Use |
|---|---|---|
| `--bg-page` | `#f7f5ee` | Page |
| `--bg-surface` | `#fdfcf7` | Cards, inputs, panels |
| `--bg-sunken` | `#eeece3` | Board columns, read-only fields, skeletons |
| `--bg-tint` | `#eef7cf` | Hover fill, success alert, drop target |
| `--text-primary` / `--border-strong` | `#151714` | Ink: text, borders, shadows, sidebar |
| `--text-secondary` | `#4b4f48` | Help text, meta |
| `--border-subtle` | `#d3d2c8` | Hairlines inside tables and lists |
| `--action-primary` | `#c5e35a` | Primary buttons, "you", client, today |
| `--action-primary-hover` | `#b3d343` | Primary hover |
| `--link` | `#3e5a12` | Links (lime dark enough to read) |
| `--status-error` / `--error-text` | `#e5483b` / `#b3271b` | Errors only |

Pipeline colours: Found paper, Contacted sunken, Replied lime 100, Call lime 200, Client lime 400,
Lost dashed outline. Follow-up tags: overdue = black with lime text, today = lime, later = outline,
none = dashed.

### Type

| Role | Font | Size / weight |
|---|---|---|
| Display (hero, page titles) | Bricolage Grotesque | 88 / 800 hero, 30 to 36 / 800 page title, tracking -3% to -4.5% |
| Card and section titles | Bricolage Grotesque | 20 to 24 / 700 |
| Interface and body | Instrument Sans | 16 body, 15 small, 14 labels / 400 to 700 |
| Data (websites, dates, counts) | DM Mono | 12 to 14 / 400 to 500 |
| Hand notes | Patrick Hand | 20 to 24, tilted -2 to -3 degrees |

Hand notes are seasoning: at most one per screen, never carrying information that is not also said
plainly somewhere else.

### Shape

| | Value |
|---|---|
| Border | 1.5 px ink (2 px on errors and high-contrast screens) |
| Radius | 3 tags, 5 badges, 8 buttons, inputs and cards, 12 columns and panels, full for chips, stages and switches |
| Shadow | 2 px small controls, 3 px buttons and cards, 4 px raised cards, 6 px dragging and dialogs |
| Spacing | 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96 px |

### Motion

| Moment | Class | Timing |
|---|---|---|
| Button or tab press | built into `.ot-btn`, `.ot-tab`, `.ot-press` | moves 3 px into its shadow, 150 ms spring |
| Content arrives | `.ot-enter` (stagger with `animation-delay` 40 to 60 ms) | 350 ms |
| Pop in (stats, empty states, toasts) | `.ot-pop` | 300 ms spring |
| Details drawer | `.ot-drawer` | slides in from the right, 320 ms |
| Card just moved | `.ot-agency--landed` | lime flash, 1 s |
| Form error | `.ot-shake` on the error text | 420 ms |
| Loading a view | `.ot-skeleton` blocks + `.ot-loader` | show after the request starts, not before 150 ms |
| Button waiting | `.ot-loader` inside the button, `aria-busy="true"` | until the request ends |
| CSV import | `.ot-progress` + `.ot-progress--busy` | until the response |
| Undo window | `.ot-toast` + `.ot-toast-timer` | 5 s |
| New client | confetti burst + `.ot-stamp` "New client" | 1.4 s, once per move |

## 5. Components (all in `tracker-components.css`)

| Need | Class |
|---|---|
| Buttons | `ot-btn` + `--primary`, `--ink`, `--on-ink`, `--ghost`, `--danger`, sizes `--md`, `--lg`, `--block` |
| Icon button | `ot-iconbtn` (always with `aria-label`) |
| Form field | `ot-field`, `ot-label`, `ot-input` (`--mono` for websites), `ot-textarea`, `ot-help`, `ot-field-error` |
| Search | `ot-search` |
| Select with menu | `ot-select`, `ot-menu`, `ot-menu-option` |
| Card | `ot-card` + `--raised`, `--ink`, `--lime` |
| Stage | `ot-stage ot-stage--{found, contacted, replied, call, client, lost}` |
| Follow-up | `ot-due` + `--overdue`, `--today`, `--none` |
| Owner initials | `ot-avatar` (`--you` for the signed-in user) |
| Board | `ot-board`, `ot-col` (`--drop` while dragging over), `ot-agency` (`--dragging`, `--landed`) |
| Table | `ot-table-wrap` > `ot-table`, `ot-mono` |
| Paging | `ot-pager`, `ot-page` (`aria-current="page"`) |
| Filters | `ot-chip` (`aria-pressed`), `ot-segmented` > `ot-segment`, `ot-count` |
| Tabs, switch | `ot-tabs` > `ot-tab`, `ot-switch` |
| Feedback | `ot-alert` (`--error`, `--success`, `--ink`), `ot-toast`, `ot-empty` |
| Dialog | `ot-scrim` > `ot-dialog`, `ot-dialog-title`, `ot-dialog-actions` |
| Numbers | `ot-stats` > `ot-stat` (`--alert` for overdue) |
| Activity | `ot-timeline` > `ot-event` (`--latest`), `ot-event-dot`, `ot-event-meta` |
| App shell | `ot-sidenav`, `ot-display`, `ot-kicker`, `ot-section`, `ot-cardbtn` |
| Personality | `ot-hand`, `ot-stamp`, `ot-doodle-stroke` |

## 5b. Logo and icons

- **Mark (option B, reach out):** a lime contact dot with two signal arcs going out, you reaching an agency. Two versions: `client/src/assets/logo-mark.svg` for ink backgrounds (paper ring, lime and paper arcs) and `logo-mark-paper.svg` for light backgrounds (ink ring and arcs, since lime or paper lines vanish on paper). Favicon: `client/public/favicon.svg` (the ink version on an ink square, replacing Vite's default).
- **Wordmark:** "outreach" in Bricolage Grotesque 800 + "tracker" in Patrick Hand, tilted -4 degrees. On ink, "tracker" is lime; on paper it sits on a lime patch (lime text on paper is unreadable).
- **Options A (card stack) and C (stamp)** stay on the Logo page of the canvas for reference, not used.
- **Navigation icons:** board, list, overdue, import, me. 24 px grid, 2 px stroke in `currentColor`, round caps, drawn by us (no icon pack). Paths in `client/src/assets/nav-icons.js`. Sidebar uses 19 px, bottom tab bar 23 px with the overdue count as a badge on the icon.

## 6. Screens

| # | Screen | Route | What it shows | API |
|---|---|---|---|---|
| 1 | Sign in | `/login` | Ink brand panel + form; error alert "Wrong email or password"; button loader | POST /api/auth/login |
| 2 | Pipeline (home) | `/` | Six columns; drag a card to change stage; click a card for details; "Overdue only" chip; leads also get an owner filter | GET /api/agencies, PATCH /:id/stage |
| 3 | Agency details | drawer over any list | Fields, owner (+ Reassign for leads), stage chips, follow-up (quick picks + date-time, past allowed), notes with edit history, activity newest first, 10 per page | GET /:id, /:id/activity, PATCH /:id/stage, /:id/follow-up, /:id/owner, POST/PATCH notes |
| 4 | Add agency | dialog | Name and website required; email checked if given; country from the list; owner picker for leads; 409 label shown under Website | POST /api/agencies |
| 5 | Agencies | `/agencies` | Table, stage chips, owner filter for leads, name search, 20 per page | GET /api/agencies?q&stage&country&owner&page |
| 6 | Overdue | `/overdue` | Active stages only, oldest first; "Tomorrow 10:00" quick reschedule; "All caught up" stamp when empty | GET /api/agencies/overdue |
| 7 | Import | `/import` | Dropzone, owner picker for leads, progress while the server works, then added and skipped counts and a row, website, reason table | POST /api/agencies/import |
| 8 | Session ended | dialog | Shown on any 401 after sign-in; "Sign in again" | any 401 |
| 9 | Phone layout | same routes under 720 px | Bottom tab bar; board as stage tabs with swipe cards (right next, left previous, Lost button, undo toast); lists as cards; full-screen drawer | PATCH /:id/stage |

App shell (desktop): ink sidebar 248 px (Pipeline, Agencies, Overdue with count, Import CSV; user card
with role badge and Sign out), top bar with page title, name search, Import CSV and Add agency.

## 7. Behaviour

- **Stage move** (drag, chip or swipe): update the card at once, send `{ from, to }`, flash the card
  lime, show "Moved X to Y" with Undo for 5 s. Undo sends the opposite move (it is logged too).
  On 409 "Stage changed, please reload": put the card back, show the error alert, reload the board.
- **Errors from the server are shown word for word**: duplicate labels ("Already in your agencies",
  "Already owned by someone else", "Already owned by <name>"), CSV reasons, 409 messages.
- **Toasts** for every saved change; Undo only on stage moves.
- **Loading**: skeleton columns or rows for lists, a loader inside the button for saves, the progress
  bar for imports. Never a full-screen spinner.
- **Empty states** say what to do next ("Drop a card here", "All caught up", "Nothing matches").
- **Dates**: "Today 15:30", "Tomorrow 10:00", "Fri 11:00", "22 Dec 10:00"; overdue as "Overdue 6h" or
  "Overdue 2d"; activity as "3d ago". Stored in UTC, shown in local time.
- **Roles**: the UI hides what an associate can't do (owner filter, Reassign, owner pickers), but the
  server is the real guard (FR-1.8).

## 8. Responsive

| Width | Layout |
|---|---|
| 1024 px and up | Ink sidebar (248 px) on the left, six board columns, table lists |
| 720 to 1023 px | Sidebar becomes an ink top bar (logo mark, nav, avatar, Sign out); the board scrolls sideways inside its box; dialogs and drawer unchanged |
| Under 720 px | Compact ink header, page title with full-width search and Add agency; nav moves to a bottom tab bar (Board, List, Overdue, Import); the board shows one stage at a time with stage tabs and swipe cards (Back / Lost / Next buttons too); lists become stacked cards; drawer goes full screen; dialogs sit at the bottom; forms go to one column |

Shell classes (all in `tracker-components.css`): `ot-shell`, `ot-sidebar` (`-logo`, `-nav`, `-spacer`, `-user`),
`ot-appmain`, `ot-topbar` (`-actions`, `-search`), `ot-content`, `ot-bottomnav` > `ot-bottomnav-item`,
`ot-stagetabs` > `ot-stagetab`, `ot-grid-2`, `ot-drawer-panel`, `ot-toast-dock`, and the sign-in screen
`ot-login`, `ot-login-brand`, `ot-login-title`, `ot-login-cards`, `ot-login-form`. Helpers: `ot-hide-md`
(hidden under 1024 px) and `ot-hide-sm` (hidden under 720 px). The React side uses
`window.matchMedia('(max-width: 719px)')` only to swap the board and list layouts; everything else is CSS.

## 9. Accessibility

- Real `<button>`, `<a>`, `<input>` and `<label>`; icon-only buttons carry `aria-label`.
- Selected states use `aria-pressed`, `aria-selected` or `aria-current`, which the CSS styles.
- Focus ring: 2 px ink (lime in dark mode), 2 px offset.
- Text contrast at least 4.5:1; lime is never used for text on the light page (use `--link`).
- Drag and swipe always have a button alternative (stage chips in the drawer, Back / Next / Lost on phone).
- Touch targets at least 44 px.

## 10. Decisions to confirm before the build

1. Undo window: 5 seconds.
2. Board cards show website, country, owner initials and follow-up; contact name only in details.
3. Overdue quick action: "Tomorrow 10:00".
4. Desktop drag library: `@dnd-kit/core` (already in `client/package.json`).
5. Dark theme: ship light only for the trial; dark tokens stay in the CSS for later.
