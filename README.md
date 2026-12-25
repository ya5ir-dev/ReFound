# ReFound

A searchable library of 312 failed startups: what they built, why they died, and the
**opportunity left behind** for people looking for a startup idea. Visitors can submit
new cases; they stay hidden until a moderator approves them at `/admin`.

Next.js 16 (App Router) + Postgres (`pg`). Works with any Postgres, including Neon.

![The ReFound home page: search and filters above cards for failed startups](docs/home.png)

The patterns page counts why they failed, and in which industries:

![Bar charts of failure reasons and industries. Running out of cash is the most common reason](docs/patterns.png)

## Pages
- `/` — search + filter by industry, failure reason, decade
- `/ideas` — every "opportunity left behind", with the same filters
- `/startup/<slug>` — story, reasons, opportunity, sources, related startups
- `/patterns` — counts by failure reason and industry
- `/submit` — public submission form (goes to review queue)
- `/admin` — password-protected review queue (approve / reject / edit); 5 wrong passwords lock that IP out for 15 minutes

## Run locally
1. Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL` — any Postgres connection string
   - `ADMIN_PASSWORD` — moderator password
   - `SESSION_SECRET` — 32+ random chars (`node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`)
2. `npm install`
3. `npm run seed` — creates the table and loads `data/startups.json` (safe to rerun; updates by slug)
4. `npm run dev` → http://localhost:3000

`npm test` checks every seed record (valid fields, known reason tags, source URLs, unique slugs, 150+ records).

## Deploy to Vercel + Neon
1. `npm i -g vercel`, then `vercel login` and `vercel link` in this folder.
2. In the Vercel dashboard → Storage → add **Neon** (Marketplace). It sets `DATABASE_URL`.
3. Add `ADMIN_PASSWORD` and `SESSION_SECRET` in Project → Settings → Environment Variables.
4. `vercel env pull .env.local`, then `npm run seed` to load the data into Neon.
5. `vercel deploy` (preview), then `vercel deploy --prod`.

## Adding data
Edit `data/startups.json` (same fields as the form; `reasons` must be keys from `lib/reasons.ts`,
`industry` from `INDUSTRIES`), run `npm test`, then `npm run seed`.
Write summaries in your own words and always link a source.

Each startup can also have `why_now` (why the idea might work today), `successors`
(one per line: who later made it work), `founders` and `investors`.

## Fact-check
`npm run factcheck` compares founding and shutdown years with each startup's English
Wikipedia infobox. Matching entries get `verified: true` (shown as "Dates checked against
source"), empty `founders` are filled from the infobox, and mismatches go to
`data/factcheck-report.json` for a person to review. Some mismatches are on purpose: a
company that stopped operating in one year may only be legally dissolved years later.
