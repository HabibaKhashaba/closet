# Closet – AI digital wardrobe

CSCE 3701 Software Engineering · American University in Cairo · Fall 2026
Team: Habiba · Salma · Bashar · Karim · Youssef · Instructor: Dr. Sherif Aly

Closet is an AI-powered wardrobe assistant. You photograph each piece once; Closet knows what is clean and at home, the weather in your city and the events on your calendar, and suggests three explained outfits from what you already own.

**Honest scope.** Sprint 1 (graded in Milestone 2) is the 15 stories below. The app also contains working **early previews** of Sprint 2 and Sprint 3 features. Every screen is labelled “Sprint 1 · Implemented”, “Sprint 2 · Early preview” or “Sprint 3 · Product preview”, and the sidebar marks each area with its sprint colour.

**Jira:** https://aucegypt-team-r73i3oon.atlassian.net/jira/software/projects/SCRUM/boards/1

## Team roles (Sprint 1, as recorded in Jira SCRUM-5 – SCRUM-38)

| Member | Role and Sprint 1 work |
| --- | --- |
| Habiba | Scrum Master · research and requirements · 4 Sprint 1 stories (US-04, 15, 16, 64) · SRS / SDD / Test Plan & Report · acceptance tests · retrospective · demo script and video · presentation |
| Youssef | Code tasks: repo and CI, validation, JWT and access control, UI screens (T-01, T-05 – T-09) · component diagram (T-13) · deployment (T-02, in progress) |
| Bashar | 3 stories (US-02 style quiz, US-03 dress code and modest preference, US-08 add a piece by photo) · UI: calendar and closet gaps (T-10) · ER / class / sequence / state diagrams (T-11) · use case model (T-12) · review prep: SDD check, present the System station (SCRUM-65, in progress) |
| Karim | 4 stories (US-01 login and register, US-06 delete account, US-09 piece details, US-46 events and calendar) · database schema, migrations and seed (T-03) · security pipeline (T-04) · review prep: demo preflight, drive the live demo (SCRUM-66, in progress) |
| Salma | 4 stories (US-11 review before saving, US-12 browse and filter, US-56 status per piece, US-71 edit a piece later) · test plan and test cases (T-14) · unit and API tests with coverage (T-15) · review prep: PowerPoint check, manual re-test (SCRUM-67, in progress) |

## Final sprint (Milestone 4) — Studio, who did what

| Feature (Jira) | What it does | Owner |
| --- | --- | --- |
| US-120 Should I buy / donate this | Outfits before and after on a virtual closet; a near-twin is “Skip” | Habiba |
| US-121 Cher mode | Spins outfits from Available pieces; lock a piece, rate the look | Salma |
| US-122 Emergency rescue | “Coffee on my shirt” → smallest change that saves the look | Habiba |
| US-123 Invitation decoder | Invitation photo/text → event, dress code, Planner event and looks | Bashar |
| US-124 Mood styling | Three looks for how you feel | Youssef |
| US-125 Recreate this look | Inspiration photo → the closest pieces you own (or a friend can lend) | Karim |
| US-126 Fit check | Mirror photo → score and one swap | Salma |
| US-128 Closet wrapped | Your style recap | Bashar |
| US-129 Friends’ closet | Request access by Closet email, see the whole closet, borrow (the owner approves); borrowed pieces join your looks and closet | Habiba |
| US-127 Stylist battle | Removed from scope | — |
| T-41 – T-54 | Shared scoring engine, strict-JSON AI gate, migration 009, Studio module and feature flags, editorial redesign and palette, sign-in page, Nour demo account, Studio tests, CI fix, v3 documents | Habiba |

**Demo accounts** (after `npm run seed`, password `Closet2026!`): `demo@closet.app` (Habiba) · `nour.demo@closet.app` (Nour, for Friends’ closet) · `admin@closet.app` (Admin). The live demo closets use real photos (`server/src/db/realPhotos.js`); CI keeps the original closet.

**Refresh after an update:** `git pull`, `npm --prefix client run build`, then in `server/`: `npm run seed && npm start` → http://localhost:4000

## How we work

- `main` is always deployable; work happens on feature branches named `US-xx-short-name`.
- Every change goes through a pull request reviewed by a teammate; tests run on every pull request (`.github/workflows/ci.yml`).
- Commit messages and branches reference the Jira story (e.g. `US-19`), so Jira links them automatically.
- The requirements and design documents are updated at every sprint review, with tracked changes.

Milestone 1 deliverables (requirements and architecture PDF, UML diagrams, clickable prototype, Jira backlog import) are in `docs/milestone1/`.

## Sprint 1 – “A working closet” (done)

| Story | What you can do |
| --- | --- |
| US-01 | Register, sign in (email or Google), sign out; 5 failed sign-ins lock the account for 15 min |
| US-02 – 04 | 4-step style quiz: styles, colours, occasions, usual dress code, modest option, city |
| US-08, 09, 11 | Add a piece by photo, enter its details, review before saving |
| US-12, 71 | Browse and filter the closet (filters combine, counts update); edit a piece later |
| US-56, 15, 16 | One of 5 statuses per piece; laundry basket; “Wash done” |
| US-46 | Add events and see them in a month view |
| US-64 | Closet gaps by category and dress code |
| US-06 | Delete the account and every photo and record |

**169 Sprint 1 tests pass** (unit, API against PostgreSQL, state-transition, security, one acceptance test per story).

## Early previews (built ahead, not Sprint 1)

| Sprint | Preview | Notes |
| --- | --- | --- |
| 2 | **Style me — the core flow:** choose the occasion → 3 complete looks shown visually (pieces, occasion, weather, match %, “Recommended because …”) → change any piece → try it on → wear, save, favourite, rate or reject with a reason | Weather from Open-Meteo, seasonal estimate as fallback |
| 2 | Mix & Match with live check and “Suggest a fix”; saved looks | |
| 3 | **Virtual Try-On Preview (US-27):** choose a full-body photo of yourself; the chosen look (including a changed piece) is placed on it; flip between the three looks; adjust the fit; remove the photo | A simulated overlay drawn in the browser, labelled as a preview. **The photo never leaves the browser tab** (not uploaded, gone when the tab closes). A photo-real provider is a planned adapter; the stylised avatar is the fallback |
| 2 | **Change one piece from a tray:** click a garment → up to 3 alternatives with the old → new match %; the three looks each have their own name | |
| 3 | **Style a forgotten piece:** Analytics → Forgotten pieces → Another chance → three looks that all contain it | |
| 2 | **Mix & Match → Suggest a fix:** a weak piece lowers the score; Suggest a fix keeps the best single swap and shows before → after | |
| 3 | **v1.4 Delete with a reason:** Torn / damaged → replacement on the shopping list; Became too small → replacement in the next size; No longer my style → never a replacement, never suggested again, learned after two in one style; Other → kept only | One policy table (`server/src/shared/deletionPolicy.js`) + `ItemDeleted` event |
| 3 | **v1.4 Shopping bag:** items from Ask Closet, replacements, wardrobe gaps and suggestions, each labelled, with a “You already own similar item” warning | `GET/POST /shopping/list`, `PATCH/DELETE /shopping/list/:id` |
| 2 | Wardrobe rules (US-84 – US-87): laundry basket time + auto-return, laundry day, recycle time, return dates, .ics calendar import, wardrobe dates on the calendar | Requested in the Milestone 1 review |
| 3 | Ask Closet: the language model (or, without a key, the keyword parser) picks one of 35 whitelisted functions; questions such as “Is my blazer clean?” only read state (including “put beige trousers in my shopping list”); every change can be undone | Set `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`; without a key the keyword parser answers |
| 3 | Analytics, forgotten pieces, Style this piece, Smart Shopping and “Do I need this?”, outfits planned for events, in-app reminders, Admin | Admin: `admin@closet.app / Closet2026!` |
| 2 | **v1.3** Explainable looks (“Recommended because …” + factors), 9 occasion templates, conflict detection with one-tap replacement (US-79), outfit history, activity log | Audit step in the API pipeline |
| 3 | **v1.3** Closet has learned (Confirm / Not accurate / exact Undo), Wardrobe Health (defined formula), duplicate-purchase warning (similarity score), Notification Center (in-app) | Rule-based, documented in the SDD |
| Stretch | **v1.3** Packing Mode (Mark as packed → status Packed), admin system health | Concept previews |

**599 / 599 automated tests pass under real Jest 29 in GitHub Actions** (407 unit + 192 API on PostgreSQL 16; [CI #5](https://github.com/HabibaKhashaba/closet/actions/runs/40905244684): all four jobs green — server tests, Vite build, browser journeys + demo check, offline demo). Browser: `e2e/demo_journey.py` (58 steps), `e2e/stateful_journey.py` (15 checkpoints) and `e2e/lifecycle_journey.py` (12 checkpoints) on the live app; the last two also on the offline demo. The first real runs found three problems the earlier sandbox runs (compatibility shims, npm registry blocked) could not: D-26 – D-28, all fixed — see `docs/milestone2/evidence/v16/ci_runs.md`. Coverage 97.53 % lines (sandbox run; the real-Jest report is the CI `coverage-report` artifact). Reset the demo data at any time with `npm run seed`.

**Build v1.6 adds one garment lifecycle** (`server/src/shared/lifecycle.js`: 9 states, 21 moves): Care (Laundry · Repairs & alterations, the tailor with a return reminder), Borrow & lend, a donate-only Donation area and a Wardrobe status on Home; see `CORRECTION_AUDIT.md` and `FINAL_ACCEPTANCE_CHECKLIST.md`.

**Build v1.5 added proactive wardrobe intelligence** (Sprint 3 preview, no new sidebar items): Still love it? (style · keep · donate), donate (v1.6: donate only), seasonal rotation, laundry risk and laundry-aware multi-day plans, repeat intelligence and outfit memory, one planned-outfit monitor (weather + availability), borrow tracker, explainable Wardrobe Health, duplicate check on add, gap confidence, trip capsule, event rescue, purchase impact and one Notification Center — all from one pure rule layer, `server/src/modules/intelligence/insights.js`. *(Cost per wear was removed in v2.0.)*

## Run it

You need Node.js 20+ and Docker (or your own PostgreSQL 16).

```bash
npm run install:all        # installs server and client packages
npm run db                 # starts PostgreSQL in Docker (closet + closet_test databases)
cp server/.env.example server/.env
npm run migrate            # creates the schema
npm run seed               # demo: demo@closet.app / Closet2026! · admin: admin@closet.app / Closet2026!
npm run api                # API on http://localhost:4000
npm run web                # web app on http://localhost:5173 (in a second terminal)
```

## Test it

```bash
npm test                   # all 599 tests (needs the closet_test database from `npm run db`)
npm run coverage           # with a coverage report in server/coverage
```

GitHub Actions is **configured** (`.github/workflows/ci.yml`): server (unit, API, coverage), client (build), e2e (demo journey, stateful journey, demo-check) and offline-demo (builds `Closet_Demo.html` and runs the stateful journey on it). It has not run on GitHub yet; until it does, the evidence is the local runs in `docs/milestone2/evidence/v15/`.

```bash
pip install playwright && python -m playwright install chromium
SHOTS=e2e-shots/ python e2e/demo_journey.py      # app on http://localhost:4000 after `npm run seed`
```

## Before a live demo

```bash
npm run seed && WEATHER_MODE=estimate npm run api   # fresh data; seasonal weather so the looks repeat
npm run demo:check                                 # preflight: "Ready: every demo check passed."
```

The full checklist with the expected values is `docs/milestone2/DEMO_PREFLIGHT.md`. Three runs from a fresh seed gave identical results (`docs/milestone2/evidence/demo_3runs/`).

## Offline demo and backup video

`bash tools/offline_demo/build.sh` builds `Closet_Demo.html`: the built web app plus the **real services and rules running on in-memory repositories** (same seed), in one file that opens with a double-click; state lasts for the browser session and the Reset badge restores the seed (`npm run demo:offline`). `tools/record_demo_video.py` records `Closet_Demo_FINAL.mp4` (the 13 demo steps, 5:33) from a fresh seed: `TRYON_PHOTO=avatar` uses the stylised avatar, or pass a consenting team member’s full-body photo. The recording is embedded in both presentation files.

## AI features (v2.1) — what the language model does

Set **one** key in `server/.env` (never commit it): `ANTHROPIC_API_KEY` (default model `claude-haiku-4-5`) or `OPENAI_API_KEY` (default `gpt-4o-mini`); `LLM_MODEL` overrides. Restart the server. `GET /api/v1/ai` shows which model is live.

| Feature | With a key | Without a key |
| --- | --- | --- |
| Ask Closet | The model understands the message (with the last turns), picks one of 36 Closet functions, the function runs on your real data, then the model writes the answer **only from those results** | Keyword parser + template wording, labelled “Closet rules” |
| AI stylist | One sentence per look about its real pieces; rejected if it names nothing in the look | Rule-based “Recommended because…” only |
| Add a piece | The model reads the photo and proposes category, colour, fabric, season, styles, dress codes and a name (only Closet's vocabulary); you check before saving | You fill the details by hand |
| Remove via Ask Closet | Always asks first: you pick a reason and press Remove | Same |

The model never sees the database or other users' data; the server sends it only the facts it needs.

## Virtual Try-On (US-118) — image-based, one piece at a time

**Flow:** Style me → 3 looks → **Virtual Try-On** on a look → choose the piece (tops, jackets/layers and dresses; shoes, bags and accessories are shown as "not supported yet") → upload a full-body photo or use the saved try-on photo → agree to the photo notice → **Generate try-on** → "Creating your virtual try-on…" → the result, labelled AI-generated → **Save result · Try another item · Back to outfit**, or **Retry** if it failed. Leaving the screen does not cancel the job; it is listed under *Virtual try-on* in the sidebar. The old in-browser overlay is still there as **Quick fit preview** (the *Preview* button on a look).

**Architecture** (`server/src/modules/tryon/`): `virtualTryOnController.js` (HTTP) → `virtualTryOnService.js` (rules, statuses PENDING → PROCESSING → COMPLETED / FAILED) → `providers/VirtualTryOnProvider.js` (contract: `generateTryOn`, `getStatus`, `getResult`) → `providers/fashnProvider.js` (FASHN API) or `providers/mockProvider.js` (no AI, for demos). The browser only calls Closet; the API key stays on the server. Data: migration `008_virtual_try_on.sql` (`tryon.virtual_try_ons`, `tryon.user_photos`). Photos and results are private files behind signed URLs.

**API** (`/api/v1/virtual-try-on`, login required): `GET /status` · `GET|PUT|DELETE /photo` · `POST /` (multipart: `wardrobeItemId`, `photo` or `useSavedPhoto=true`, `savePhoto`, `outfitId`, `outfitItemIds`, `consent=true`) → 202 · `GET /` · `GET /:id` (poll) · `POST /:id/save` · `POST /:id/retry` · `DELETE /:id`.

**Setup** in `server/.env` (never commit it):

```
TRYON_PROVIDER=fashn          # fashn | mock | none  (default: fashn when FASHN_API_KEY is set, otherwise none)
FASHN_API_KEY=fa-...          # from https://app.fashn.ai → API keys
# FASHN_MODEL=tryon-v1.6  TRYON_DAILY_LIMIT=20  TRYON_TIMEOUT_MS=180000  TRYON_CATEGORIES=Top,Layer,Dress
```

Without a key, use `TRYON_PROVIDER=mock` to run the whole flow (the "result" is your own photo, labelled *Mock result · no AI was used*). Run `npm run migrate` once for the new tables.

**Tests:** `server/tests/unit/virtual_tryon.test.js` (VT-01 – VT-27), `server/tests/api/virtual_tryon_api.test.js` (API-VT01 – VT09, real PostgreSQL, provider mocked), `e2e/virtual_tryon_journey.py` (browser, live app with `TRYON_PROVIDER=mock` or the offline demo).

## Deploy

`render.yaml` is a Render blueprint: one web service (API + built web app) and one PostgreSQL database. On Render, choose **New → Blueprint**, pick this repository, and set `CLIENT_ORIGIN` to the service URL.

## Code map

```
client/src/        React web app (MVC): api.js = model, App.jsx = controller, screens/ = views
server/src/
  gateway/         security pipeline: security.js → validation → authenticate.js → accessControl.js
  modules/         identity · profile · wardrobe · availability · planner · privacy ·
                   outfits · recommendation (engine, weather adapter) · assistant (LLM adapter,
                   keyword parser) · shopping · admin
  events/          in-process event bus (Observer)
  shared/          vocabulary (requirements §3.1), validation, errors
  db/              connection, migrations runner, demo seed
server/migrations/ SQL schema (001 Sprint 1 … 007 lifecycle, 008 virtual try-on)
server/seed/photos 29 original garment illustrations for the demo closet
server/tests/      unit/ and api/ (acceptance.test.js = one test per story)
docs/              Milestone 1 and Milestone 2 documents and diagrams
```

## Milestone 2 submission (Sprint 1) — what to read

| File (in `docs/final/`) | What it is |
| --- | --- |
| `Closet_SRS_v2.0.pdf` | Software Requirements Specification — one consolidated version; use case diagrams in 2.2 and Appendix B; Virtual Try-On in 4.23 |
| `Closet_SDD_v2.0.pdf` | Software Design Document — architecture, class, sequence, data; design evolution and Virtual Try-On in chapter 8 |
| `Closet_Test_Plan_and_Report_v2.0.pdf` | Test levels, techniques, results, defects D-29 – D-32 |

The documents are generated from the sources by `docs/final/build_v2.py` + `make.py` (SRS/SDD) and `extra_docs.py` (test report). The presentation is submitted on Canvas.

**Who presents what:** Habiba — opening, Sprint 1, feedback, closing · Karim — three looks · Youssef — Virtual Try-On and the component diagram · Bashar — the use case diagram · Salma — testing and retrospective.

## Documents

| Milestone | Files |
| --- | --- |
| Milestone 1 | `docs/milestone1/` – requirements and architecture, use case and component diagrams, prototype |
| Milestone 2 (final) | `docs/final/` – **v2.0 documents** (above). |
| Milestone 2 (history) | `docs/milestone2/` – build v1.6: Closet_SRS_v1.3 and Closet_SDD_v1.3, revision 5 (front matter on top of the tracked v1.2 baseline; builders in `rev5/`, revision 4 in `rev4/`), Test Plan and Report v1.3, Traceability v1.6, API table v1.6, 24 diagrams (SVG + PNG, D24 – D26 new in v1.6), the test plan and report, the presentation (interactive, linear, PDF) and one presenter pack (Q&A, Jira checklist, verification matrix), the demo script and `DEMO_PREFLIGHT.md`; test evidence in `evidence/` (including three fresh-seed demo runs); slide sources in `slides-source/`. Earlier drafts are in the git history. |
