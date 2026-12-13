# ToDooz Master Brief

Dec 9, 2026 · @Drew

## Purpose and vision

ToDooz is a cross-device web app that takes a building-envelope survey from first walk-through to a finished, client-ready Word report — with no blanks and every finding backed by a verified photo.

- **Owner:** TwoFish Enterprises. The code, checklists and methodology are proprietary and confidential.
- **First customer:** AESS field surveys (schools, campuses, commercial and government buildings).
- **Today:** a phone/iPad checklist used on live projects (MICA, Volvo, Suburban York). This brief covers the rebuild in Claude Code.
- **Benchmark:** AkitaBox. ToDooz should be easier to use and smarter at collecting, sorting, identifying, calculating and reporting.

**The one-line test:** a first-time surveyor can open ToDooz on a phone, walk a building, and hand Drew a complete report draft without training.

## Users and access

Three roles; only admins can change the app, the checklists or the cost data.

| Role | Who | Can do | Cannot do |
| --- | --- | --- | --- |
| Admin | Drew, Reese | Everything: edit checklists, rates, templates, users; see costs | — |
| Surveyor | Suzie, Bob, Joe | Create surveys, add findings, photos, voice notes; generate reports | Edit checklists or templates; see labor rates or costs |
| Client viewer (later) | Building owners, partners such as Trane or Ameresco | View a shared, finished report | See internal notes, rates, costs or other projects |

**Cost vault.** Labor rates and all material and labor costs live in a separate, password-protected area. They never appear on a surveyor or client screen. Reports show only client-facing totals Drew chooses to show.

## Core workflow

&#91;embedded content: ToDooz workflow · 5 stages\]

Collect, Verify and Organize happen on site; Calculate and Report can be finished at the office. A finding is report-ready only when it has a verified photo and a written description.

## Feature requirements by stage

Each stage must work offline in the field and save automatically; nothing in a later stage may block an earlier one.

### 1. Collect

- Project → Building → Area/Elevation → Finding hierarchy (e.g. MICA → Gateway → North elevation → Window W-12).
- Checklist sections: roof/walls, windows, stairwells, compartmentalization, wall openings, plus other building items (AkitaBox-style assets: doors, HVAC units, fixtures).
- Fast entry: big tap targets, pick lists, counts with +/−, last-used values remembered.
- Voice notes: say "take note" and dictate; the app transcribes and attaches it to the current finding.
- Never require calculation inputs (heating/cooling, setpoints, utility rates) to save a finding.

### 2. Verify

- Photo and video capture in-app, plus a Google Photos picker (beta test on MICA Gateway).
- Separate the "photo dump" from verified photos: only photos tagged to a finding with a written description go in the report.
- AI assist: suggest the issue type, location and a draft description from a photo; the surveyor accepts or edits.

### 3. Organize

- Plot findings on a floor plan or elevation image (tap to drop a pin).
- Running totals by building, issue type and location (e.g. 42 windows, 18 failed sealant joints).
- Filters and sorting; flag duplicates and findings missing a photo or description.

### 4. Calculate

- Air-leakage, energy and dollar savings using the AESS Building Envelope Methodology workbook.
- Costs, savings and payback per measure and per building, pulled from the cost vault.
- Inputs can be filled in later, at the office; missing inputs are listed, not blocking.

### 5. Report

- One-tap Word (.docx) export following the AESS report outline.
- Pre-flight check: the report will not export while any field is blank or any finding lacks a verified photo and description; it lists what is missing.
- Client-facing output never includes rates, internal costs or internal notes.

## UX and design principles

ToDooz must feel as easy as an iPhone app to someone using it for the first time, not just to Drew.

1. **One thing per screen.** Each screen asks one question or shows one list; a clear next button moves on.
2. **Thumb-first.** Buttons at least 48 px, primary actions at the bottom, usable one-handed with gloves.
3. **Readable outdoors.** High contrast, large type (17 px body minimum), light and dark modes.
4. **Smooth flow.** Consistent fonts, colors and transitions between pages and prompts; no dead ends, always a back button.
5. **Never lose work.** Autosave every change; works with no signal and syncs when back online.
6. **Show progress.** Each building shows what is complete, what is missing a photo, and what is report-ready.
7. **Plain words.** Field language ("Window", "Sealant", "Photo"), no software jargon.

## Data model

Everything hangs off a Project; a Finding is the unit that flows through all five stages.

| Record | Key fields | Belongs to |
| --- | --- | --- |
| Project | Name, client, address, survey dates, status | — |
| Building | Name, type, floor area, year built, plan/elevation images | Project |
| Area | Floor, elevation or room name | Building |
| Finding | Category, issue type, count, size, location pin, description, severity, status | Area |
| Media | Photo/video file, source (camera or Google Photos), verified yes/no, caption | Finding (or unassigned photo dump) |
| Voice note | Audio, transcript | Finding |
| Calc inputs | Heating/cooling type, setpoints, utility rates, climate data | Building |
| Cost item (vault) | Measure, unit, material cost, labor hours, labor rate | Admin only |
| Report | Template version, generated date, pre-flight result, .docx file | Project |
| User | Name, role (Admin / Surveyor / Viewer) | — |

## Tech stack and architecture

ToDooz will be an installable web app (PWA) that runs in the browser on iPhone, iPad and Android, with one shared cloud backend. Supabase handles the database and logins; Cloudflare handles file storage, calculations and hosting.

| Layer | Choice | Why |
| --- | --- | --- |
| Front end | React + TypeScript, Vite, installable PWA | One codebase for Apple and Android; Claude Code works well with it |
| Offline storage | IndexedDB on the device, synced in the background | Surveys keep working with no signal |
| Backend and database | Supabase (Postgres, auth, roles) | Logins, roles and row-level security out of the box |
| Photos and video | Cloudflare R2 (Standard for active projects, Infrequent Access for archived ones), compressed on device before upload | Far cheaper than Supabase storage, with no download fees; fast uploads on job-site connections |
| Google Photos | Google Photos Picker API | Lets surveyors pull photos taken outside the app |
| AI photo and voice | Claude API (vision for photos, transcripts for notes) | Draft issue type and description for the surveyor to accept; a Max plan's monthly API credits can cover this cost |
| Calculations | Workbook formulas rebuilt as tested code in Cloudflare Workers | Same results as the AESS workbook; formulas stay on the server, out of users' view |
| Reports | .docx generated from an AESS Word template | Matches the reports clients already receive |
| Code and hosting | GitHub (Drew's account) + Cloudflare Pages | Free hosting on the same Cloudflare account; every change deployed automatically |

## How the pieces fit

The phone app never holds a secret key: every sensitive request goes through the Cloudflare Worker, which checks the person's login before it does anything.

&#91;embedded content: How the pieces fit · 7 parts\]

Think of ToDooz as a restaurant:

| Part | Restaurant role | What it does |
| --- | --- | --- |
| ToDooz app (React) | Dining room | The screens, buttons and forms people use; saves findings and photos on the phone first so work never stops without signal |
| GitHub | Recipe book | Holds the code and every change; saving a change starts an update to the live app |
| Cloudflare Pages | Building | Hosts the app on the internet and republishes it automatically when GitHub changes |
| Supabase | Front desk and filing cabinet | Sign-up, login, roles, and the survey data |
| Cloudflare Worker | Security guard | Checks the login with Supabase, then handles uploads, cost-vault requests, calculations and outside services |
| Cloudflare R2 | Storage room | Photos and files; all survey photos on the locked shelf |
| Claude API and other services | Outside suppliers | AI photo drafts and similar services, reached only through the Worker |

**A typical photo upload:**

1. The surveyor takes a photo; the app saves it on the phone right away.
2. When there is signal, the app sends it to the Worker with the surveyor's login.
3. The Worker confirms the login with Supabase, then saves the photo on R2's locked shelf.
4. To show a photo later, the Worker hands out a short-lived link to a logged-in user with the right role.

**Rules:**

- Secret keys (Claude API, R2, Supabase service role) live only on the Worker, never in the app. Anything in the app can be seen by anyone.
- Supabase's public "anon" key may sit in the app; row-level security rules decide who can read what.
- Client photos never go on R2's public shelf; it holds only things like the app logo.
- The Worker checks the role before returning anything from the cost vault, and it runs the workbook calculations so the formulas never reach the phone.

## Security and confidentiality

ToDooz holds TwoFish's proprietary methodology and clients' building data, so access is locked down by default.

- Every user signs in; no shared logins. Roles are enforced on the server, not just hidden in the screens.
- Cost vault needs a second password and is visible to Admins only.
- Checklists, templates and calculation logic are marked "Proprietary and Confidential – TwoFish Enterprises".
- The GitHub repository stays private under Drew's account; collaborators (Reese, outside helpers) get access by invitation and can be removed.
- Client data is separated by project; a client viewer sees only their own finished report.
- Daily backups of the database and photo storage.

## Build phases

&#91;embedded content: ToDooz build roadmap · 4 phases, 3 gates\]

Each phase ships something the team can use on a live survey; the next phase starts only after its gate is passed. Phase 1 replaces today's checklist, so Suzie, Bob and Joe can switch over early.

## Open questions

- [ ] Answered: yes, the complete AESS Building Envelope Methodology workbook is ready to share for Phase 3. Yes
- [ ] Which Word report should be the master template (e.g. the latest MICA or Volvo report)?Volvo
- [ ] Should existing ToDooz surveys (MICA, Volvo, Suburban York) be imported into the new app?yes
- [ ] Should client viewers log in to see reports, or just receive the Word file?word file
- [ ] Floor plans: will surveyors have PDF plans to pin on, or photos of elevations?both
- [ ] What role should the friend helping with Claude Code have — reviewer only, or commit access?commit access

## How to use this brief with Claude Code

Save this brief in the repository as `BRIEF.md` and point Claude Code at it at the start of every session.

1. Add a short `CLAUDE.md` in the repository root: "Read BRIEF.md first. Build one phase at a time. Never show cost data outside the vault. Ask before changing the data model."
2. Start each session with one task from the current phase, e.g. "Phase 1: build the Finding screen per BRIEF.md section Feature requirements, Collect."
3. Ask Claude Code to write tests for every calculation and to compare results against the AESS workbook.
4. Test each change on an iPhone and an Android phone before merging.
5. Update this brief when a decision changes, so Claude Code, Reese and outside helpers all work from the same plan.
