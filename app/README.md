# ToDooz app (Claude Code version)

The new ToDooz web app, built to `../BRIEF.md`. The old app lives in `../legacy` and keeps running until this one replaces it.

## Run it

```bash
cd app
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

Copy `.env.example` to `.env.local` and add the Supabase keys when the Supabase project exists. Without them the app runs fully offline on the device.

## Phase 1 status (Field core)

Done:
- Project → Building → Area → Finding flow
- Finding screen: category, issue, count (+/−), severity, description
- In-app photos (camera or library), compressed on the device, marked verified
- Report-ready check: description + at least one verified photo
- Autosave on every change; works offline (IndexedDB) and installs as an app (PWA)

Next:
- Logins and roles (Admin / Surveyor) with Supabase
- Sync findings to Supabase and photos to Cloudflare R2
- Unassigned "photo dump" screen
- Hosting on Cloudflare Pages
