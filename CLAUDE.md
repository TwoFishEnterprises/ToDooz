# ToDooz – instructions for Claude Code

Proprietary and Confidential – TwoFish Enterprises.

## Start here
- Read `BRIEF.md` first, every session. It is the source of truth for scope, stack, data model and phases.
- Build one phase at a time, in the order in BRIEF.md. Do not start a later phase's features early.
- If a request conflicts with BRIEF.md, stop and ask Drew before building.

## Hard rules
- Never show labor rates or material/labor costs outside the admin-only, password-protected cost vault. Enforce roles on the server, not just in the UI.
- Never let calculation inputs block saving field data. Collecting findings must always work, offline included.
- Ask before changing the data model or the tech stack.
- Keep the repository private. Never commit secrets, API keys or client data.

## Security architecture (see BRIEF.md, "How the pieces fit"; diagram in docs/architecture.png)
- Secret keys (Claude API, R2, Supabase service role) live only in the Cloudflare Worker. Never put them in the React app: anything in the app can be seen by anyone.
- Only Supabase's public anon key may be in the app; protect data with Supabase row-level security.
- Every sensitive request (uploads, photo links, cost vault, calculations, outside APIs) goes app → Worker. The Worker verifies the Supabase login and role first.
- All survey photos go to the private R2 bucket; serve them only through short-lived signed links from the Worker. The public bucket holds only app assets such as the logo.
- Workbook calculations run in the Worker; formulas never ship to the phone.
- Offline first: save to the device, then sync through the Worker when online.

## Stack (see BRIEF.md for details)
- Front end: React + TypeScript, Vite, installable PWA (iPhone, iPad, Android).
- Database and logins: Supabase.
- Photos and files: Cloudflare R2. Calculations: Cloudflare Workers. Hosting: Cloudflare Pages.
- Reports: .docx generated from the AESS Word template.

## How to work
- Keep screens dead simple for first-time users: one task per screen, large tap targets, plain field language.
- Write tests for every calculation and check results against the AESS workbook.
- Make small, reviewable commits with clear messages.
- Test on a phone-sized screen before calling a feature done.
